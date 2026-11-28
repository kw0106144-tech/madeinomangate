// Test helpers for Reem's web search: a D1 stand-in on node:sqlite with schema/websearch.sql, a mocked fetch, request builders.
// Never calls a real provider or Anam: every fetch goes to the mock, and an unexpected URL fails the test.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { hmacHex, TOOL_SECRET_LABEL } from "../_lib/websearch.js";
import { NAMES as N } from "../_lib/names.js";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const ANAM_KEY = "test-anam-key-not-real-0123456789";
export const WS_KEY = "tvly-test-key-not-real";

/* a minimal D1: prepare(sql).bind(...).first(col) / .run() / .all() */
export function d1({ schema = true } = {}) {
  const db = new DatabaseSync(":memory:");
  if (schema) db.exec(readFileSync(ROOT + "schema/websearch.sql", "utf8"));
  const wrap = (sql, args = []) => ({
    bind: (...a) => wrap(sql, a),
    async first(col) { const r = db.prepare(sql).get(...args); return r == null ? null : col ? r[col] : r; },
    async run() { db.prepare(sql).run(...args); return { success: true }; },
    async all() { return { results: db.prepare(sql).all(...args) }; },
  });
  return { prepare: sql => wrap(sql), _db: db };
}
export const toolSecretFor = (key = ANAM_KEY) => hmacHex(key, TOOL_SECRET_LABEL);

/* fetch mock: routes = [{match: RegExp | fn(url, init), reply: fn(url, init) → Response | object}] ; calls recorded */
export function mockFetch(routes) {
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    calls.push({ url: u, init });
    for (const r of routes) {
      const ok = r.match instanceof RegExp ? r.match.test(u) : r.match(u, init);
      if (ok) { const v = await r.reply(u, init); return v instanceof Response ? v : new Response(JSON.stringify(v), { status: 200, headers: { "Content-Type": "application/json" } }); }
    }
    throw new Error("unexpected fetch in a test: " + u);
  };
  return { calls, restore: () => { globalThis.fetch = real; } };
}
export const jsonRes = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

export async function toolReq(path, body, { secret, method = "POST", headers = {} } = {}) {
  const h = { "Content-Type": "application/json", ...headers };
  if (secret !== null) h["X-Reem-Tool"] = secret === undefined ? await toolSecretFor() : secret;
  return new Request("https://madeinomangate.pages.dev" + path, { method, headers: h, ...(method === "GET" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }) });
}
export const ctx = () => { const p = []; return { waitUntil: x => p.push(Promise.resolve(x).catch(() => null)), flush: () => Promise.all(p) }; };
/* Tavily-shaped answer */
export const tavily = results => ({ results: results.map(r => ({ title: r.title, url: r.url, content: r.snippet || "", published_date: r.date || "" })) });
