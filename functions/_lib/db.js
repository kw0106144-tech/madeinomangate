// Shared D1 + HTTP helpers for the Pages Functions (binding DB = D1 database mom-db, schema/*.sql).
// Fail soft: without the binding, or before the schema is applied, every API answers 503 {code: "db_off"}.

export const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
export const json = (status, body, extra) => new Response(JSON.stringify(body), { status, headers: extra ? { ...H, ...extra } : H });

export class ApiError extends Error {
  constructor(status, code, msg, extra) { super(msg || code); this.status = status; this.code = code; this.extra = extra || {}; }
}
export const DB_OFF = { error: "الخدمة غير متاحة مؤقتاً، حاول بعد قليل. / The service is temporarily unavailable, please try again shortly.", code: "db_off" };
export const noTable = e => /no such table|no such column/i.test(String((e && e.message) || e || ""));

/* turns any thrown error into a JSON answer (never a stack or a body in the response) */
export function errOut(e, where) {
  if (e instanceof ApiError) return json(e.status, { error: e.message, code: e.code, ...e.extra });
  if (noTable(e)) return json(503, DB_OFF);
  console.error("api error", where || "", (e && e.message) || e);
  return json(500, { error: "حدث خطأ غير متوقع، حاول مرة أخرى. / Something went wrong, please try again.", code: "server_error" });
}
export function needDb(env) { if (!env || !env.DB || typeof env.DB.prepare !== "function") throw new ApiError(503, "db_off", DB_OFF.error); return env.DB; }

/* request body: JSON only, bounded */
export async function readJson(request, max = 32768) {
  const len = +(request.headers.get("Content-Length") || 0);
  if (len > max) throw new ApiError(413, "too_large", "الطلب كبير جداً. / The request is too large.");
  const ct = (request.headers.get("Content-Type") || "").toLowerCase();
  if (ct && !ct.includes("application/json") && !ct.includes("text/plain")) throw new ApiError(415, "json_only", "أرسل البيانات بصيغة JSON. / Send the data as JSON.");
  const raw = await request.text();
  if (raw.length > max) throw new ApiError(413, "too_large", "الطلب كبير جداً. / The request is too large.");
  let v; try { v = raw ? JSON.parse(raw) : {}; } catch (e) { throw new ApiError(400, "bad_json", "بيانات غير صالحة. / Invalid data."); }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new ApiError(400, "bad_json", "بيانات غير صالحة. / Invalid data.");
  return v;
}
/* same-site browsers only for state-changing calls (a missing Origin = a non-browser client, allowed) */
export function sameOrigin(request, url) {
  const o = request.headers.get("Origin");
  if (o && o !== url.origin) throw new ApiError(403, "origin", "غير مسموح. / Forbidden.");
}

export const now = () => new Date().toISOString();
export const iso = ms => new Date(ms).toISOString();
/* Oman calendar year (Asia/Muscat is UTC+4 all year, no daylight saving) */
export const uaeYear = (ms = Date.now()) => new Date(ms + 4 * 3600000).getUTCFullYear();

/* one line of text: no control characters, collapsed spaces, bounded */
export const line = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
/* several lines: control characters out, at most two blank lines in a row, bounded */
export const lines = (v, max) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);

const RID = "23456789abcdefghjkmnpqrstuvwxyz";
/* random id from a 31-letter alphabet, no modulo bias */
export function rid(n) { let s = ""; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 248 && s.length < n) s += RID[b % 31]; return s; }
/* 32-character url-safe secret (192 random bits) */
export function token32() { let s = ""; for (const x of crypto.getRandomValues(new Uint8Array(24))) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
export const TOKEN_RX = /^[A-Za-z0-9_-]{32}$/;

const enc = new TextEncoder();
export async function sha256(s) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(s))))].map(b => b.toString(16).padStart(2, "0")).join(""); }
export function safeEq(a, b) {
  a = String(a || ""); b = String(b || ""); if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}

/* the network an address belongs to: IPv4 as is, IPv6 as its /64 (one household or office) */
export function ipNet(raw) {
  let ip = String(raw || "").split(",")[0].trim().toLowerCase().replace(/^\[|\](:\d+)?$/g, "").replace(/%.*$/, "");
  const v4 = ip.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (v4 && (!ip.includes(":") || /^(0{0,4}:){0,5}(::)?ffff:/.test(ip) || ip.startsWith("::"))) return v4[1];
  if (!ip.includes(":")) return ip;
  const [h, t] = ip.split("::"), hs = h ? h.split(":") : [], ts = t ? t.split(":") : [];
  const g = t !== undefined ? [...hs, ...Array(Math.max(0, 8 - hs.length - ts.length)).fill("0"), ...ts] : hs;
  return g.slice(0, 4).map(x => (x || "0").replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
/* the salt of the network hashes: AUTH_SECRET when set, else a random value kept in the database (never in the repository) */
const SALT = new WeakMap();
async function salt(env) {
  const s = String(env.AUTH_SECRET || "").trim(); if (s) return s;
  const db = needDb(env); if (SALT.has(db)) return SALT.get(db);
  await db.prepare("INSERT OR IGNORE INTO mqa_meta (k, v) VALUES ('ip_salt', ?)").bind(token32() + token32()).run();
  const v = await db.prepare("SELECT v FROM mqa_meta WHERE k = 'ip_salt'").first("v");
  SALT.set(db, v); return v;
}
/* keyed hash of the caller's network — a raw IP is never stored */
export async function ipHash(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  return (await sha256((await salt(env)) + "|ip|" + ipNet(ip))).slice(0, 32);
}
export async function keyHash(env, s) { return (await sha256((await salt(env)) + "|k|" + s)).slice(0, 32); }

/* fixed-window counter in D1: true while this call is within `limit` per `windowSec` */
export async function rateOk(env, key, limit, windowSec, nowMs = Date.now()) {
  const db = needDb(env), win = Math.floor(nowMs / 1000 / windowSec), k = key + "|" + win;
  const n = await db.prepare("INSERT INTO mqa_rl (k, n, exp) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k, iso((win + 1) * windowSec * 1000)).first("n");
  if (Math.random() < 0.02) { try { await db.prepare("DELETE FROM mqa_rl WHERE exp < ?").bind(iso(nowMs)).run(); } catch (e) { /* housekeeping only */ } }
  return (n || 0) <= limit;
}
/* next running number of a sequence ('inq:2026' → 1, 2, 3 …) */
export async function nextSeq(env, k) {
  const n = await needDb(env).prepare("INSERT INTO mqa_seq (k, n) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k).first("n");
  if (!(n > 0)) throw new Error("sequence failed");
  return n;
}
export const pad6 = n => String(n).padStart(6, "0");
