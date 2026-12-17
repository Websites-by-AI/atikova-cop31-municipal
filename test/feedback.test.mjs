// Unit test for the cop31-ai feedback forwarder (patch 1). No network: fetch is stubbed.
//   node --test feedback.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost, onRequestGet } from "../functions/api/feedback.js";

function kv() {
  const m = new Map();
  return {
    async put(k, v) { m.set(k, v); },
    async get(k) { return m.get(k) ?? null; },
    async list({ prefix }) { return { keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; },
    _map: m,
  };
}
const req = (body) => ({ json: async () => body });
const calls = [];
globalThis.fetch = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 }; };

test("bare vote: stored, NOT forwarded", async () => {
  calls.length = 0;
  const env = { FEEDBACK_KV: kv() };
  const r = await onRequestPost({ request: req({ q: "metan", vote: "up", comment: "" }), env });
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal(j.stored, true);
  assert.equal(j.forwarded, false);
  assert.equal(calls.length, 0);
});

test("feedback with a comment: forwarded to /api/requests, never blocking", async () => {
  calls.length = 0;
  const env = { FEEDBACK_KV: kv() };
  let scheduled = null;
  const r = await onRequestPost({
    request: req({ q: "gıda atığı", vote: "down", comment: "please add composting sessions", page: "/ask" }),
    env,
    waitUntil: (p) => { scheduled = p; },
  });
  const j = await r.json();
  assert.equal(j.stored, true);
  assert.ok(scheduled, "waitUntil was used");
  await scheduled;                    // forwarded flips once the request settles
  await scheduled;
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://autonomous.atikova.com/api/requests");
  const body = JSON.parse(calls[0].init.body);
  assert.equal(j.forwarded, false, "responded before the fire-and-forget request settled");
  assert.equal(body.source, "web:cop31-ai");
  assert.equal(body.locale, "tr");
  assert.match(body.text, /^\[cop31-ai feedback · vote=down · query="gıda atığı"\] please add composting sessions$/);
});

test("persian comment gets locale fa", async () => {
  calls.length = 0;
  const env = {};
  await onRequestPost({ request: req({ q: "x", vote: "up", comment: "لطفاً جلسات کمپوست را اضافه کنید" }), env });
  assert.equal(JSON.parse(calls[0].init.body).locale, "fa");
});

test("short flap of text (<8 chars) is not forwarded", async () => {
  calls.length = 0;
  await onRequestPost({ request: req({ q: "x", vote: "up", comment: "ok" }), env: {} });
  assert.equal(calls.length, 0);
});

test("agent down → response is still 200 ok", async () => {
  globalThis.fetch = async () => { throw new Error("boom"); };
  const r = await onRequestPost({ request: req({ q: "x", vote: "up", comment: "a long enough comment" }), env: {} });
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal(j.forwarded, false);
  assert.equal(r.status, 200);
});

test("GET still aggregates", async () => {
  globalThis.fetch = async () => ({ ok: true, status: 200 });
  const env = { FEEDBACK_KV: kv() };
  await onRequestPost({ request: req({ q: "methane", vote: "up", comment: "keep it" }), env });
  const j = await (await onRequestGet({ env })).json();
  assert.equal(j.n, 1);
  assert.equal(j.up, 1);
  assert.equal(j.comments.length, 1);
});
