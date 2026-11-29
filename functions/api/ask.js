// /api/ask — retrieval + knowledge-graph "RAG" over the COP31 published programmes.
// Cloudflare Pages Function. No external AI API, no key, no model download: every
// sentence is assembled from database rows, so times, rooms, organisers and URLs
// cannot be invented. Turkish and English queries both work (lexicon in kb.js).
//
//   GET  /api/ask?q=metan&k=6
//   POST /api/ask  {"q":"atık finansmanı 11 kasım sabah","k":6,"date":"2026-11-11","timeFrom":"06:00","timeTo":"12:30"}

import { KB } from '../_lib/kb.js';

const STOP = new Set(('a an the of and or for on in at to with from by about into over under is are was ' +
  'were be been what which who whom whose when where why how show find me list give tell any all please ' +
  'session sessions meeting meetings event events during cop cop31 conference programme program schedule ' +
  'discuss discussion panel panels side day days morning afternoon evening night week date time ' +
  'january february march april may june july august september october november december ' +
  'nov dec mon tue wed thu fri sat sun monday tuesday wednesday thursday friday saturday sunday ' +
  'için icin ve ile bir bu şu da de mi mu tüm tum hepsi bugün bugun').split(' '));

const fold = s => (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c')
  .replace(/ö/g, 'o').replace(/ü/g, 'u');

const NULLS = new Set(KB.nulls || []);
const TR_SUFFIX = ['lari','leri','lar','ler','nin','nun','dan','den','tan','ten','nda','nde','ini','unu',
                   'yi','yu','ya','ye','in','un','in','i','u','e','a','ı','nin','sı','si','su','sü'];
function trStem(t) {
  for (const s of TR_SUFFIX) if (t.length > s.length + 2 && t.endsWith(s)) {
    const base = t.slice(0, -s.length);
    const alts = [base, base.replace(/g$/, 'k'), base.replace(/b$/, 'p'), base.replace(/c$/, 'c'),
                  base.replace(/d$/, 't'), base + 'k', base + 'g'];
    for (const a of alts) if (LEX[a]) return a;
  }
  return t;
}
const LEX = KB.lex || {};

function toks(s) {
  return [...new Set(fold(s).split(/[^a-z0-9]+/)
    .filter(t => t.length > 2 && !STOP.has(t) && !NULLS.has(t)))];
}

// expand each raw token to {term, weight}: original 0.5 if it exists in the index,
// lexicon translation 1.0, plus lexicon phrase matches ("sıfır atık" → "zero waste")
function expandTerms(q) {
  const f = fold(q);
  const out = new Map();
  const add = (t, w) => {
    const variants = [t, t + 's', t.replace(/s$/, ''), t.replace(/^waste$/, 'wastes')];
    for (const v of variants) {
      if (KB.postings[v]) { out.set(v, Math.max(out.get(v) || 0, w)); return; }
    }
  };
  for (const [tr, ens] of Object.entries(LEX)) {
    if (tr.length > 2 && f.includes(tr)) for (const e of ens) add(e, 1.0);
  }
  for (const raw of toks(q)) {
    const t = trStem(raw);
    if (t !== raw && LEX[t]) { for (const e of LEX[t]) add(e, 1.0); continue; }
    if (KB.postings[t]) { add(t, 0.6); continue; }
    if (LEX[t]) { for (const e of LEX[t]) add(e, 0.95); continue; }
    // English plural / Turkish-derived variants
    const alt = [t.replace(/g$/, 'k'), t.replace(/s$/, ''), t + 's'];
    let done = false;
    for (const a of alt) {
      if (KB.postings[a]) { add(a, 0.55); done = true; break; }
      if (LEX[a]) { for (const e of LEX[a]) add(e, 0.9); done = true; break; }
    }
    if (done) continue;
    if (t.length >= 5) {          // careful prefix match, capped
      let hit = 0;
      for (const term2 of Object.keys(KB.postings)) {
        if (hit > 25) break;
        if (term2.startsWith(t) && term2 !== t) { add(term2, 0.45); hit++; }
      }
    }
  }
  return [...out.entries()].map(([term, weight]) => ({ term, weight }));
}

function parseIntent(q, opt = {}) {
  const f = fold(q);
  const it = { dates: [], timeFrom: '', timeTo: '', pavilion: opt.pavilion || '', topics: [] };
  let m;
  if ((m = f.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:kasim|nov)\w*\b/)))
    it.dates.push('2026-11-' + String(+m[1]).padStart(2, '0'));
  if ((m = f.match(/\b(\d{1,2})\s*\.?\s*(?:gun|day)\b/)) || (m = f.match(/\b(?:gun|day)\s*(\d{1,2})\b/))) {
    const n = +m[1];
    if (n >= 1 && n <= 12) {
      const d = new Date(Date.UTC(2026, 10, 9) + (n - 1) * 864e5);
      it.dates.push(d.toISOString().slice(0, 10));
    }
  }
  if ((m = f.match(/\b(20\d\d-\d\d-\d\d)\b/))) it.dates.push(m[1]);
  if (/sabah|morning/.test(f)) { it.timeFrom = '06:00'; it.timeTo = '12:30'; }
  if (/ogleden|afternoon/.test(f)) { it.timeFrom = '12:30'; it.timeTo = '17:30'; }
  if (/aksam|evening/.test(f)) { it.timeFrom = '17:00'; it.timeTo = '23:59'; }
  if (opt.date) it.dates = [opt.date];
  if (opt.timeFrom) it.timeFrom = opt.timeFrom;
  if (opt.timeTo) it.timeTo = opt.timeTo;
  for (const t of KB.topics) if (f.includes(t)) it.topics.push(t);
  return it;
}

function search(q, opt = {}) {
  const it = parseIntent(q, opt);
  const k = Math.min(Math.max(+opt.k || 10, 1), 40);
  const terms = expandTerms(q);
  const N = KB.rows.length;
  const scores = new Map();
  const add = (i, v) => scores.set(i, (scores.get(i) || 0) + v);

  for (const { term, weight } of terms) {
    const p = KB.postings[term];
    if (!p) continue;
    const df = Object.keys(p).length;
    const idf = Math.log(1 + N / Math.max(1, df));
    for (const [i, w] of Object.entries(p)) add(+i, w * idf * weight);
    // graph expansion: topic-cluster siblings at low weight
    const rel = (KB.expand[term] || []).filter(x => x.length > 2);
    for (const r of rel.slice(0, 4)) {
      const pr = KB.postings[r];
      if (!pr) continue;
      const idfr = Math.log(1 + N / Math.max(1, Object.keys(pr).length));
      for (const [i, w] of Object.entries(pr)) add(+i, w * idfr * 0.22);
    }
  }

  let out = [...scores.entries()].map(([i, s]) => {
    const r = KB.rows[i];
    let bonus = 0;
    if (it.dates.length && it.dates.includes(r[2])) bonus += 3.0;
    if (it.timeFrom && r[3] && r[3] >= it.timeFrom && r[3] <= (it.timeTo || '23:59')) bonus += 1.3;
    if (it.pavilion && fold(r[6]).includes(fold(it.pavilion))) bonus += 2.5;
    const t = fold(r[1]);
    for (const { term } of terms) if (t.includes(term)) bonus += 0.7;
    return { i, score: s / Math.max(1, terms.length) + bonus };
  });

  if (it.dates.length) {
    const onDate = out.filter(x => it.dates.includes(KB.rows[x.i][2]));
    if (onDate.length) out = onDate;
  }
  if (it.pavilion) {
    const inPav = out.filter(x => fold(KB.rows[x.i][6]).includes(fold(it.pavilion)));
    if (inPav.length) out = inPav;
  }
  out.sort((a, b) => b.score - a.score);

  const empty = !out.length;
  const rows = out.slice(0, k).map(({ i, score }) => {
    const r = KB.rows[i];
    return {
      id: i, title: r[1], date: r[2], start: r[3], end: r[4],
      venue: r[5] || r[6], pavilion: r[6], organiser: r[7], link: r[8], source: r[9],
      type: r[10], speakers: r[11], score: Math.round(score * 100) / 100,
    };
  });
  const suggest = empty ? Object.entries(KB.topic_counts || {})
    .sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, c]) => ({ topic: t, n: c })) : [];
  return { intent: it, terms: terms.map(x => x.term), rows, empty, suggest };
}

const T = {
  tr: {
    none: (q, n) => `“${q}” için bu veritabanında eşleşme yok. Veritabanı yalnızca yayınlanmış programları kapsıyor (4 kaynak · ${n} oturum · 9–19 Kasım 2026). Konuyu genişletin, tarihi kaldırın veya aşağıdaki başlıklardan birine dokunun. Uydurma satır üretilmedi.`,
    head: (q, c, w) => `“${q}” için ${c} oturum · ${w}.`,
    allDays: 'tüm günler',
    venue: 'Mekân', org: 'Düzenleyici', terms: 'Eşleşen terimler',
    footer: 'Her satır bir veritabanı kaydından gelir; saat, salon ve link uydurulmaz.',
    limits: 'Yalnızca yayınlanmış program alt kümesi · saatler basıldığı gibi (Antalya, UTC+3) · sahada doğrulanmadı · bağımsız çalışma, UNFCCC ürünü değil, onay yok',
  },
  en: {
    none: (q, n) => `No match for “${q}” in this database. It covers published programmes only (4 sources · ${n} sessions · 9–19 Nov 2026). Broaden the topic, drop the date, or tap one of the suggestions below. No row was invented.`,
    head: (q, c, w) => `${c} session${c === 1 ? '' : 's'} for “${q}” · ${w}.`,
    allDays: 'all days',
    venue: 'Venue', org: 'Organiser', terms: 'Matched terms',
    footer: 'Every row comes from a database record; times, rooms and links are never generated.',
    limits: 'Published programme subset only · times as printed (Antalya, UTC+3) · not verified on site · independent artefact, not a UNFCCC product, not endorsed',
  },
  fa: {
    none: (q, n) => `برای «${q}» در این پایگاه داده چیزی پیدا نشد. این پایگاه فقط برنامه‌های منتشرشده را دارد (۴ منبع · ${n} نشست · ۹ تا ۱۹ نوامبر ۲۰۲۶). موضوع را گسترده‌تر کنید، تاریخ را بردارید یا یکی از پیشنهادهای زیر را بزنید. هیچ ردیفی ساخته نشده است.`,
    head: (q, c, w) => `${c} نشست برای «${q}» · ${w}.`,
    allDays: 'همهٔ روزها',
    venue: 'مکان', org: 'برگزارکننده', terms: 'واژه‌های منطبق',
    footer: 'هر ردیف از یک رکورد پایگاه داده می‌آید؛ ساعت، سالن و لینک ساخته نمی‌شود.',
    limits: 'فقط زیرمجموعهٔ برنامهٔ منتشرشده · ساعت‌ها همان‌گونه که چاپ شده (آنتالیا، UTC+3) · در محل بررسی نشده · اثر مستقل، محصول UNFCCC نیست، تأیید نشده',
  },
};
function compose(q, res, lang) {
  const L = T[lang] || T.en;
  const { rows, intent, terms, empty } = res;
  if (empty) return L.none(q, KB.stats.rows);
  const when = intent.dates.length ? intent.dates.join(', ') : L.allDays;
  const venues = [...new Set(rows.map(r => r.venue).filter(Boolean))].slice(0, 3).join(' · ');
  const short = o => {
    const base = String(o).split(' (')[0].trim();          // drop parenthetical notes
    return base.length > 46 ? base.slice(0, 43).replace(/[\s,;:-]+$/, '') + '…' : base;
  };
  const orgs = [...new Set(rows.map(r => r.organiser).filter(Boolean))].slice(0, 2).map(short).join(' · ');
  const parts = [L.head(q, rows.length, when)];
  if (venues) parts.push(`${L.venue}: ${venues}.`);
  if (orgs) parts.push(`${L.org}: ${orgs}.`);
  if (terms.length) parts.push(`${L.terms}: ${terms.slice(0, 8).join(', ')}.`);
  parts.push(L.footer);
  return parts.join(' ');
}

const normLang = v => (v && ['tr', 'en', 'fa'].includes(String(v).toLowerCase())) ? String(v).toLowerCase() : 'en';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};
function payload(q, res, lang) {
  const L = T[lang] || T.en;
  return {
    engine: 'retrieval+kg', lang: T[lang] ? lang : 'en', q, intent: res.intent, usedTerms: res.terms,
    answer: compose(q, res, lang), results: res.rows, suggest: res.suggest,
    limits: L.limits, stats: KB.stats,
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const q = u.searchParams.get('q') || '';
  const res = search(q, {
    k: u.searchParams.get('k'), pavilion: u.searchParams.get('pavilion'),
    date: u.searchParams.get('date'), timeFrom: u.searchParams.get('timeFrom'),
    timeTo: u.searchParams.get('timeTo'),
  });
  return new Response(JSON.stringify(payload(q, res, normLang(u.searchParams.get('lang')))), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60', ...CORS },
  });
}

export async function onRequestPost({ request }) {
  let opt = {};
  try { opt = await request.json(); } catch { /* empty body */ }
  const q = (opt.q || '').toString().slice(0, 300);
  const res = search(q, opt);
  return new Response(JSON.stringify(payload(q, res, normLang(opt.lang))), {
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS },
  });
}
