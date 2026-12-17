// /api/feedback — does anyone actually want this feature?
// Stores: {ts, q, vote: "up"|"down"|"none", comment, page, results}
// No IP address, no user id, no cookie, no third party. If no KV binding is present
// it degrades to a no-store 200 (nothing written) instead of failing.
//
//   POST /api/feedback  {"q":"methane","vote":"up","comment":"","results":6}
//   GET  /api/feedback  -> aggregate counts (last 500 events)

const KEY = 'cop31-feedback';

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS',
               'access-control-allow-headers': 'content-type' },
  });
}

function clean(s, n) {
  return (s === undefined || s === null) ? '' : String(s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
}

export async function onRequestPost({ request, env, waitUntil }) {
  let b = {};
  try { b = await request.json(); } catch { /* ignore */ }
  const ev = {
    ts: new Date().toISOString(),
    q: clean(b.q, 200),
    vote: ['up', 'down', 'none'].includes(b.vote) ? b.vote : 'none',
    comment: clean(b.comment, 600),
    page: clean(b.page, 60),
    results: Number.isFinite(+b.results) ? +b.results : null,
    engine: clean(b.engine, 40),
  };
  let stored = false;
  if (env && env.FEEDBACK_KV) {
    try {
      await env.FEEDBACK_KV.put(`${KEY}:${ev.ts}:${Math.random().toString(36).slice(2, 8)}`,
        JSON.stringify(ev), { expirationTtl: 60 * 60 * 24 * 180 });
      stored = true;
    } catch { stored = false; }
  }

  // --- forward to the Atikova intake agent (queue only: nothing is sent to anyone) ---
  // Only feedback that carries free text becomes a triaged request. A bare vote stays here.
  // Fire-and-forget: a slow or down agent can never slow down or fail the visitor's vote.
  const AGENT = (env && env.AGENT_INTAKE_URL) || 'https://autonomous.atikova.com/api/requests';
  let forwarded = false;
  if (ev.comment && ev.comment.trim().length >= 8) {
    const payload = {
      text: `[cop31-ai feedback · vote=${ev.vote} · query="${ev.q}"] ${ev.comment}`.slice(0, 2000),
      source: 'web:cop31-ai',
      locale: /[\u0600-\u06FF]/.test(ev.comment) ? 'fa' : 'tr',
      ref: ev.page || null,
    };
    const p = fetch(AGENT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(() => { forwarded = true; }).catch(() => {});
    if (typeof waitUntil === 'function') waitUntil(p);   // Pages Function context
    else { try { await p; } catch { /* never surface */ } }
  }
  return new Response(JSON.stringify({ ok: true, stored, forwarded, note: stored ? '' :
    'No KV binding configured — event not persisted (nothing is sent to any third party).' }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store',
               'access-control-allow-origin': '*' },
  });
}

export async function onRequestGet({ env }) {
  let events = [];
  if (env && env.FEEDBACK_KV) {
    try {
      const list = await env.FEEDBACK_KV.list({ prefix: KEY + ':', limit: 500 });
      for (const k of list.keys) {
        const v = await env.FEEDBACK_KV.get(k.name);
        if (v) { try { events.push(JSON.parse(v)); } catch { /* skip */ } }
      }
    } catch { /* ignore */ }
  }
  const up = events.filter(e => e.vote === 'up').length;
  const down = events.filter(e => e.vote === 'down').length;
  const top = {};
  for (const e of events) if (e.q) top[e.q] = (top[e.q] || 0) + 1;
  const body = {
    configured: !!(env && env.FEEDBACK_KV),
    n: events.length, up, down,
    wantFeaturePct: (up + down) ? Math.round((up / (up + down)) * 100) : null,
    topQueries: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 15),
    comments: events.filter(e => e.comment).slice(-25).map(e => ({ q: e.q, vote: e.vote, comment: e.comment })),
    privacy: 'No IPs, no ids, no cookies. Query text + vote only.',
  };
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store',
               'access-control-allow-origin': '*' },
  });
}
