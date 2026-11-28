// N-Genius (Network International) adapter: access token → order → hosted payment page; the order state is ALWAYS re-queried
// server-side (the return URL and a webhook only say "look again"). Config from Pages secrets / vars:
//   NGENIUS_API_KEY (secret, the portal's API key — sent as "Authorization: Basic <key>"), NGENIUS_OUTLET_REF (secret, outlet UUID),
//   NGENIUS_ENV = "sandbox" (default) | "live".
// Amounts are integers in hundredths of the currency everywhere in the platform (inquiries.js: fee × 100). N-Genius takes the ISO 4217
// minor unit, which for the Omani rial is the baisa (1/1000 OMR, 3 decimals): ngValue / fromNgValue convert at this boundary only, so
// 400.00 OMR = 40000 hundredths = 400000 baisa. No card data ever passes through here.
import { ApiError, sha256, line } from "./db.js";

export const NG_HOST = Object.freeze({ sandbox: "api-gateway.sandbox.ngenius-payments.com", live: "api-gateway.ngenius-payments.com" });
const OUTLET_RX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, KEY_RX = /^[\x21-\x7e]{16,1024}$/;
const PAGE_RX = /^(?:[a-z0-9-]+\.){1,4}ngenius-payments\.com$/;
/* ISO 4217 currencies with three decimals (the rest have two) */
const DEC3 = new Set(["OMR", "BHD", "KWD", "JOD", "IQD", "LYD", "TND"]);
export const ngValue = (hundredths, cur) => DEC3.has(String(cur || "").toUpperCase()) ? hundredths * 10 : hundredths;
export const fromNgValue = (v, cur) => { const n = Number(v); return DEC3.has(String(cur || "").toUpperCase()) ? (n % 10 === 0 ? n / 10 : NaN) : n; };

export const ngMode = env => (String((env && env.NGENIUS_ENV) || "").trim().toLowerCase() === "live" ? "live" : "sandbox");
/* the configuration for one mode (a payment is always queried in the mode it was created in) */
export function ngConfig(env, mode) {
  const m = mode === "live" || mode === "sandbox" ? mode : ngMode(env);
  const api_key = String((env && env.NGENIUS_API_KEY) || "").trim(), outlet = String((env && env.NGENIUS_OUTLET_REF) || "").trim();
  return { mode: m, host: NG_HOST[m], api_key, outlet, ready: KEY_RX.test(api_key) && OUTLET_RX.test(outlet) };
}
/* only an https page on ngenius-payments.com may receive the payer */
export function okPayPage(u) {
  let x; try { x = new URL(String(u)); } catch (e) { return false; }
  return x.protocol === "https:" && !x.username && !x.password && !x.port && PAGE_RX.test(x.hostname) && !/[\s"'<>`\\]/.test(String(u));
}

async function call(url, init) {
  let r;
  try { r = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) }); }
  catch (e) { throw new ApiError(502, "provider_error", "بوابة الدفع لا تستجيب الآن. / The payment gateway is not responding.", { provider_code: e && e.name === "TimeoutError" ? "timeout" : "network" }); }
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = null; }
  return { status: r.status, ok: r.ok, json: j };
}
function provErr(r, step) {
  const j = (r && r.json) || {}, e0 = Array.isArray(j.errors) && j.errors[0] ? j.errors[0] : {};
  // the most specific reason first: N-Genius puts it in errors[0].errorCode (e.g. a field name), j.code is only the HTTP status again
  const c = e0.errorCode || e0.code || j.errorCode || (typeof j.code === "string" ? j.code : "") || "";
  if (e0.message || e0.localizedMessage) console.warn("ngenius", step, r && r.status, String(e0.errorCode || ""), String(e0.localizedMessage || e0.message || "").slice(0, 160));
  return new ApiError(502, "provider_error", "بوابة الدفع لم تُكمل الطلب، حاول بعد قليل. / The payment gateway did not complete the request, please try again shortly.",
    { provider_code: `${step}:http_${r ? r.status : 0}` + (/^[A-Za-z0-9_.-]{1,60}$/.test(String(c)) ? ":" + c : "") });
}

const TOK = new Map(); // host|key hash → {token, exp}
export function _clearTokenCache() { TOK.clear(); }
export async function ngToken(cfg) {
  const k = cfg.host + "|" + (await sha256(cfg.api_key)).slice(0, 16), c = TOK.get(k);
  if (c && c.exp > Date.now()) return c.token;
  const r = await call(`https://${cfg.host}/identity/auth/access-token`, { method: "POST", headers: { Authorization: "Basic " + cfg.api_key, "Content-Type": "application/vnd.ni-identity.v1+json", Accept: "application/vnd.ni-identity.v1+json" }, body: "" }); // an explicit empty body (Content-Length: 0): the gateway refuses a POST without a length
  if (!r.ok || !r.json || !r.json.access_token) throw provErr(r, "token");
  const token = String(r.json.access_token);
  TOK.set(k, { token, exp: Date.now() + Math.max(0, (+r.json.expires_in || 300) - 30) * 1000 });
  return token;
}

/* creates a PURCHASE order → {redirect_url, ref, state} */
export async function ngCreateOrder(cfg, o) {
  if (!Number.isInteger(o.amount_minor) || o.amount_minor <= 0) throw new ApiError(500, "bad_amount", "amount");
  const tok = await ngToken(cfg);
  const b = { action: "PURCHASE", amount: { currencyCode: o.currency, value: ngValue(o.amount_minor, o.currency) }, emailAddress: o.email || undefined, merchantOrderReference: o.merchant_ref, language: o.lang === "en" ? "en" : "ar",
    merchantAttributes: { redirectUrl: o.redirect_url, cancelUrl: o.cancel_url, skipConfirmationPage: true } };
  const r = await call(`https://${cfg.host}/transactions/outlets/${encodeURIComponent(cfg.outlet)}/orders`, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/vnd.ni-payment.v2+json", Accept: "application/vnd.ni-payment.v2+json" }, body: JSON.stringify(b) });
  const j = r.json || {}, href = j._links && j._links.payment && j._links.payment.href;
  const st = j._embedded && Array.isArray(j._embedded.payment) && j._embedded.payment[0] && j._embedded.payment[0].state;
  if (!r.ok || !j.reference || !href) throw provErr(r, "order");
  if (!okPayPage(href)) throw new ApiError(502, "provider_error", "عنوان صفحة الدفع غير متوقع. / Unexpected payment page address.", { provider_code: "redirect_url" });
  return { redirect_url: String(href), ref: line(String(j.reference), 120), state: line(st || "", 40) };
}

const NG_PAID = ["PURCHASED", "CAPTURED"], NG_FAIL = ["FAILED", "DECLINED", "CANCELLED", "REVERSED", "EXPIRED", "VOIDED"];
/* an order → {status: paid | failed | pending, raw, txn} (one PURCHASED / CAPTURED payment is enough) */
export function ngClassify(o) {
  const ps = (o && o._embedded && Array.isArray(o._embedded.payment) ? o._embedded.payment : []).filter(Boolean);
  const paid = ps.find(p => NG_PAID.includes(String(p.state || "").toUpperCase()));
  if (paid) return { status: "paid", raw: String(paid.state).toUpperCase(), txn: line(paid._id || paid.reference || "", 120) };
  const last = ps[ps.length - 1], raw = String((last && last.state) || (o && o.state) || "").toUpperCase();
  return { status: NG_FAIL.includes(raw) ? "failed" : "pending", raw: line(raw || "UNKNOWN", 40), txn: line((last && (last._id || last.reference)) || "", 120) };
}
/* the authoritative state of one of our orders */
export async function ngGetOrder(cfg, ref) {
  const tok = await ngToken(cfg);
  const r = await call(`https://${cfg.host}/transactions/outlets/${encodeURIComponent(cfg.outlet)}/orders/${encodeURIComponent(ref)}`, { method: "GET", headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.ni-payment.v2+json" } });
  const o = r.json;
  if (!r.ok || !o || String(o.reference || "") !== String(ref)) throw provErr(r, "status");
  const c = ngClassify(o);
  return { event_key: `ngenius:${ref}:${c.raw}`, status: c.status, raw_status: c.raw, provider_txn: c.txn,
    amount_minor: fromNgValue(o.amount && o.amount.value, o.amount && o.amount.currencyCode), currency: line((o.amount && o.amount.currencyCode) || "", 3).toUpperCase(), merchant_ref: line(o.merchantOrderReference || "", 80) };
}
