/* «شراكات صناعية» — industrial partnerships (owner 2026-12-31: the board of Made in Egypt Gate, PR 106, on every «Made in» platform).
   A member posts that he looks for a partner — KINDS: an alliance to bid for a tender (tender_alliance: the items one factory cannot
   cover), idle capacity offered (capacity_offer), capacity needed (capacity_need), an export agent / distributor (export_agent), an
   expansion partner (expansion). The TEAM reviews every post from the owner's /admin before it goes live (functions/_lib/admin.js, the
   «شراكات صناعية» tab, audited in admin_audit). Other members ask to join with a short message; the poster sees it without the
   requester's name and accepts or declines; once he accepts, he sees the requester's company, the requester is told by e-mail and the
   team gets an e-mail with both companies to introduce the two sides. Decline → the requester is told. The requester may withdraw.
   Rules (owner decisions 2026-11-29, as in Egypt): no phone, e-mail, link or social account in any text (functions/_lib/contacts.js
   contactIn → 400 contact_in_text); no promise of returns or profit percentages (RETURNS_RX → 400 no_returns: the platform carries no
   investment offers); the board shows the kind, sector and governorate, NEVER the company, the member id or a contact. Posts a month by
   plan (POSTS_A_MONTH = config/plans.json «partners»; functions/_tests/plans.test.mjs holds them together); browsing and asking to join
   need a paid plan (Basic or above). Every session of this platform is a full e-mail-code sign-in (auth.js has no e-mailed link session).
   The owner's switch (partner_settings k = 'on', default OFF): every member endpoint answers 503 feature_off while it is off, and 503
   partners_off until schema/partners.sql is applied. The public GET …/state (cacheable 5 minutes) tells the pages whether to show the board.
   Member routes (functions/api/me/partners/[[path]].js):
     GET    /api/me/partners/state                         → {on, kinds, sectors, regions} (no sign-in; Cache-Control public, max-age=300)
     GET    /api/me/partners/board?kind=&sector=&region=&q= → live posts (anonymous), newest first, 100 max · {locked, count} below Basic
     GET    /api/me/partners                               → {state, posts (mine, each with the requests it received), sent (my requests)}
     POST   /api/me/partners                               {kind, title, body, needs?, offers?, sector?, region?, tender_ref?, closing?} → 201 pending
     POST   /api/me/partners/<id>                          {action: "close"} · DELETE /api/me/partners/<id> (mine only)
     POST   /api/me/partners/<id>/request                  {message} → 201 (one per post per member, 10 a day)
     POST   /api/me/partners/requests/<rid>                {action: "accept" | "decline"} (the poster) · {action: "withdraw"} (the sender)
   /admin (functions/_lib/admin.js, after its own session + admin-mailbox check): GET /api/me/admin/partners?status= ·
     POST /api/me/admin/partners/<id> {status: live | rejected | closed, note} · POST /api/me/admin/partners/switch {on: true | false}. */
import { ApiError, json, errOut, needDb, readJson, sameOrigin, line, lines, now, iso, rateOk } from "./db.js";
import { authMember, bearer, secretOf, effPlan, adminEmails } from "./auth.js";
import { sendMail, bilingual } from "./mail.js";
import { SITE } from "./mail-center.js";
import { contactIn, CONTACT_MSG_TEXT } from "./contacts.js";
import { EMIRATES, CATEGORIES } from "./inquiries.js";
import { EM } from "./rfq-route.js";
import { supplierName } from "./orders.js";
import { PLAN_LV } from "./opps.js";

/* ---------- the lines of this country (the only block to change when the module is copied to another Gulf platform) ---------- */
export const COUNTRY = Object.freeze({
  brand: ["منصة صنع في عمان", "Made in Oman Gate"],
  currency: "OMR",
  tz: 4,                                          // Asia/Muscat, UTC+4 all year
  site: SITE,                                     // https://www.madeinomangate.com
  hosts: ["https://www.madeinomangate.com", "https://madeinomangate.com", "https://madeinomangate.pages.dev"],
  regions: EMIRATES.map(c => [c, (EM[c] || [c, c])[0], (EM[c] || [c, c])[1]]),   // the eleven governorates (MCT, DHO …)
  sectors: CATEGORIES.map(c => [c, ...({ steel: ["حديد ومعادن", "Steel and metals"], wood: ["أخشاب وأثاث", "Wood and furniture"], plastic: ["بلاستيك", "Plastics"],
    food: ["أغذية", "Food"], paper: ["ورق وتغليف", "Paper and packaging"], chem: ["كيماويات", "Chemicals"], oil: ["نفط وغاز", "Oil and gas"], other: ["أخرى", "Others"] }[c] || [c, c])]),
});

export const KINDS = ["tender_alliance", "capacity_offer", "capacity_need", "export_agent", "expansion"];
export const KIND_NAME = { tender_alliance: ["تحالف لدخول مناقصة", "Tender alliance"], capacity_offer: ["طاقة إنتاجية متاحة", "Capacity available"],
  capacity_need: ["مطلوب طاقة إنتاجية", "Capacity needed"], export_agent: ["وكيل أو موزّع للتصدير", "Export agent / distributor"], expansion: ["شريك توسعة", "Expansion partner"] };
/* posts a month by plan (config/plans.json «partners»; -1 would be unlimited). Browsing and asking to join: Basic (level 2) or above */
export const POSTS_A_MONTH = Object.freeze({ visitor: 0, profile: 0, basic: 2, premium: 5, partner: 15, strategic: 50 });
export const PAID_LV = 2;
export const POST_DAYS = 60;                     // a post without a closing day stays up 60 days
export const REQ_PER_DAY = 10, POSTS_PER_HOUR = 4;
const LIM = { title: [8, 120], body: [30, 2000], needs: 600, offers: 600, message: [10, 800], note: 500 };
const ID_RX = /^pp-[0-9a-f]{10}$/, DAY_RX = /^\d{4}-\d{2}-\d{2}$/;
const SECTOR_KEYS = COUNTRY.sectors.map(s => s[0]), REGION_KEYS = COUNTRY.regions.map(r => r[0]);
/* a public promise of returns («عائد 30%», «أرباح مضمونة», "ROI 40%") is an investment offer: never on this board (Made in Egypt Gate's rule, as is) */
export const RETURNS_RX = /(عائد|أرباح|ارباح|ربح|ربحية|عوائد|فايدة|فائدة|return|roi|profit|yield)[^.\n]{0,40}?(\d+\s*(%|٪|في\s*المية|بالمائة|percent))|(\d+\s*(%|٪)\s*[^.\n]{0,20}?(عائد|أرباح|ارباح|ربح|سنوي|شهري|return|roi|profit))|(أرباح|عائد|ربح)\s*(مضمون|مضمونة|ثابت|ثابتة)|guaranteed\s+(return|profit)/i;
const RETURNS_ERR = "ماتكتبش نسب أرباح أو عائد مضمون: المنصة مابتعرضش عروض استثمار. اكتب إنت محتاج إيه وبتقدّم إيه / no profit percentages or guaranteed returns: the platform does not carry investment offers — write what you need and what you bring";
export const toAscii = s => String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const CONTACT_ERR = `${CONTACT_MSG_TEXT.ar} / ${CONTACT_MSG_TEXT.en}`;
const err = (s, c, m, x) => new ApiError(s, c, m, x);
const bad = (field, code, msg) => err(400, code, msg, { field, errors: [{ field, code }] });
const hex5 = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, "0")).join("");
export const localDay = (ms = Date.now()) => new Date(ms + COUNTRY.tz * 3600e3).toISOString().slice(0, 10);
/* the end of a local day, in UTC (23:59:59 in Oman) */
export const dayEnd = d => iso(Date.parse(d + "T23:59:59.000Z") - COUNTRY.tz * 3600e3);
const monthStart = (ms = Date.now()) => iso(Date.parse(localDay(ms).slice(0, 8) + "01T00:00:00.000Z") - COUNTRY.tz * 3600e3);
const lv = m => PLAN_LV[effPlan(m)] || 0;
const allowance = m => { const a = POSTS_A_MONTH[effPlan(m)]; return a === undefined ? 0 : a; };

/* ---------- the tables and the owner's switch (fail soft until schema/partners.sql is applied) ---------- */
const STORE = new WeakMap();
export async function partnersStoreOn(env) {
  if (!env || !env.DB || typeof env.DB.prepare !== "function") return false;
  if (STORE.get(env.DB)) return true;
  try {
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name IN ('partner_posts', 'partner_requests', 'partner_settings')").first("n");
    if (n === 3) STORE.set(env.DB, true);
    return n === 3;
  } catch (e) { return false; }
}
/* the switch: ON only when the owner set it (no row = OFF) */
export async function partnersOn(env) {
  if (!(await partnersStoreOn(env))) return false;
  try { return (await env.DB.prepare("SELECT v FROM partner_settings WHERE k = 'on'").first("v")) === "1"; } catch (e) { return false; }
}
const OFF = () => err(503, "feature_off", "الشراكات الصناعية غير متاحة حالياً / industrial partnerships are not available right now", { feature: "partners" });
const NO_STORE = () => err(503, "partners_off", "الشراكات الصناعية غير مفعّلة بعد على المنصة / industrial partnerships are not enabled yet");

/* a tender / RFQ / project page of THIS site only (never another site's link: that is a contact route) → its clean path, "" or null */
export function tenderRef(v) {
  let s = line(v, 300);
  if (!s) return "";
  for (const h of COUNTRY.hosts) if (s.toLowerCase().startsWith(h)) { s = s.slice(h.length); break; }
  const hash = s.indexOf("#"), path = (hash < 0 ? s : s.slice(0, hash)).split("?")[0].replace(/\.html$/, ""), key = hash < 0 ? "" : s.slice(hash + 1);
  const m = /^\/(opportunity|project)$/.exec(path);
  if (!m || !/^[A-Za-z0-9_.%-]{1,160}$/.test(key)) return null;
  return "/" + m[1] + "#" + (m[1] === "opportunity" ? key.toLowerCase() : key);
}
/* the post's checks: lengths, lists, no contacts, no promised returns → the clean post (throws 400) */
export function checkPost(b) {
  const kind = line(b.kind, 30), title = line(b.title, LIM.title[1]), text = lines(b.body, LIM.body[1]), needs = lines(b.needs, LIM.needs), offers = lines(b.offers, LIM.offers);
  const sector = line(b.sector, 20).toLowerCase(), region = line(b.region, 3).toUpperCase(), closing = line(toAscii(b.closing), 10);
  if (!KINDS.includes(kind)) throw bad("kind", "invalid_field", "اختر نوع الشراكة / choose the kind of partnership");
  if (title.length < LIM.title[0]) throw bad("title", "invalid_field", `العنوان قصير (${LIM.title[0]} أحرف على الأقل) / the title is too short (at least ${LIM.title[0]} characters)`);
  if (text.length < LIM.body[0]) throw bad("body", "invalid_field", `اكتب تفاصيل أكثر (${LIM.body[0]} حرفاً على الأقل) / write more details (at least ${LIM.body[0]} characters)`);
  if (sector && !SECTOR_KEYS.includes(sector)) throw bad("sector", "invalid_field", "القطاع غير صحيح / invalid sector");
  if (region && !REGION_KEYS.includes(region)) throw bad("region", "invalid_field", "المحافظة غير صحيحة / invalid governorate");
  if (closing && (!DAY_RX.test(closing) || isNaN(Date.parse(closing + "T00:00:00Z")))) throw bad("closing", "invalid_field", "التاريخ غير صحيح (YYYY-MM-DD) / invalid date (YYYY-MM-DD)");
  if (closing && closing < localDay()) throw bad("closing", "invalid_field", "آخر موعد قبل اليوم / the deadline is before today");
  const ref = tenderRef(b.tender_ref);
  if (ref === null) throw bad("tender_ref", "invalid_field", "الرابط يجب أن يكون صفحة مناقصة أو طلب أسعار أو مشروع على المنصة / the link must be a tender, RFQ or project page of the platform");
  for (const [f, v] of [["title", title], ["body", text], ["needs", needs], ["offers", offers]]) checkText(f, v);
  return { kind, title, body: text, needs, offers, sector, region, tender_ref: ref || "", closing };
}
function checkText(field, v) {
  if (contactIn(v)) throw bad(field, "contact_in_text", CONTACT_ERR);
  if (RETURNS_RX.test(toAscii(v))) throw bad(field, "no_returns", RETURNS_ERR);
}
/* the board's view: never the company, never the member id */
const boardOut = r => ({ id: r.id, kind: r.kind, title: r.title, body: r.body, needs: r.needs, offers: r.offers, sector: r.sector, region: r.region, tender_ref: r.tender_ref, closing: r.closing, created_at: r.created_at, expires_at: r.expires_at });
const liveNow = (r, t = now()) => r.status === "live" && String(r.expires_at) > t;
const mineOut = r => ({ ...boardOut(r), status: liveNow(r) ? "live" : (r.status === "live" ? "expired" : r.status), review_note: r.status === "rejected" ? r.review_note : "" });
async function usedThisMonth(env, mid) { return (await env.DB.prepare("SELECT COUNT(*) AS n FROM partner_posts WHERE member_id = ? AND created_at >= ?").bind(mid, monthStart()).first("n")) || 0; }
const all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results || [];
const first = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).first();

/* ---------- e-mail (functions/_lib/mail.js; never throws) ---------- */
const FOOT = { ar: COUNTRY.brand[0] + " · «شراكات صناعية»: التعارف بين الطرفين يتم عن طريق فريق المنصة، والمنصة ليست طرفاً في أي اتفاق بينكما.",
  en: COUNTRY.brand[1] + " · «Industrial partnerships»: the platform team introduces the two sides; the platform is not a party to any agreement between them." };
async function mailTo(env, to, id, subjectAr, subjectEn, ar, en, url, what) {
  try {
    if (!to) return false;
    const r = await sendMail(env, { to, id, subject: `${subjectAr} / ${subjectEn}`, ...bilingual({ lang: "ar", ar, en, footAr: FOOT.ar, footEn: FOOT.en, button: url ? { url, ar: "افتح «شراكات صناعية»", en: "Open «Industrial partnerships»" } : null }), log: { kind: "partners", what } });
    return !!r.sent;
  } catch (e) { console.warn("partners mail", (e && e.name) || "error"); return false; }
}
async function tell(env, memberId, id, subjectAr, subjectEn, ar, en) {
  const m = await first(env, "SELECT email FROM members WHERE id = ?", memberId).catch(() => null);
  return mailTo(env, m && m.email, id, subjectAr, subjectEn, ar, en, COUNTRY.site + "/partners#mine", subjectEn);
}
async function team(env, id, subjectAr, subjectEn, ar, en, url) {
  let n = 0, i = 0;
  for (const to of adminEmails(env)) if (await mailTo(env, to, `${id}-${i++}`, "[مطلوب من الإدارة] " + subjectAr, "[Action needed] " + subjectEn, ar, en, url, subjectEn)) n++;
  return n;
}

/* ---------- the public state: GET /api/me/partners/state ---------- */
export async function stateOut(env) {
  return { on: await partnersOn(env), kinds: KINDS.map(k => [k, KIND_NAME[k][0], KIND_NAME[k][1]]), sectors: COUNTRY.sectors, regions: COUNTRY.regions };
}

/* ---------- the member: /api/me/partners* ---------- */
export async function handlePartners(request, env) {
  env = env || {};
  const url = new URL(request.url), p = url.pathname.replace(/^\/api\/me\/partners/, "").replace(/\/+$/, "") || "/", M = request.method;
  try {
    if (p === "/state" && (M === "GET" || M === "HEAD")) {
      return new Response(JSON.stringify(await stateOut(env)), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
    }
    if (!["GET", "POST", "DELETE"].includes(M)) return json(405, { error: "GET / POST / DELETE only", code: "method" });
    needDb(env);
    if (!(await partnersStoreOn(env))) throw NO_STORE();
    if (!(await partnersOn(env))) throw OFF();
    if (!secretOf(env)) throw err(503, "auth_off", "الحسابات غير متاحة بعد / accounts are not available yet");
    const m = bearer(request) ? await authMember(request, env) : null;
    if (!m) throw err(401, "unauthorized", "سجّل الدخول أولاً / sign in first");
    if (M !== "GET") sameOrigin(request, url);
    const allow = allowance(m), paid = lv(m) >= PAID_LV;
    const state = async () => { const used = await usedThisMonth(env, m.id); return { plan: effPlan(m), paid, allowance: allow, used, left: allow < 0 ? -1 : Math.max(0, allow - used), post_days: POST_DAYS }; };

    if (p === "/board" && M === "GET") {
      if (!paid) return json(200, { ok: true, locked: true, count: (await first(env, "SELECT COUNT(*) AS n FROM partner_posts WHERE status = 'live' AND expires_at > ?", now()) || { n: 0 }).n, state: await state() });
      const w = ["status = 'live'", "expires_at > ?"], a = [now()];
      const kind = line(url.searchParams.get("kind"), 30), sector = line(url.searchParams.get("sector"), 20).toLowerCase(), region = line(url.searchParams.get("region"), 3).toUpperCase(), q = line(url.searchParams.get("q"), 80);
      if (KINDS.includes(kind)) { w.push("kind = ?"); a.push(kind); }
      if (SECTOR_KEYS.includes(sector)) { w.push("sector = ?"); a.push(sector); }
      if (REGION_KEYS.includes(region)) { w.push("region = ?"); a.push(region); }
      if (q.length >= 2) { const l = "%" + q.replace(/[%_]/g, "") + "%"; w.push("(title LIKE ? OR body LIKE ? OR needs LIKE ? OR offers LIKE ?)"); a.push(l, l, l, l); }
      const rows = await all(env, `SELECT * FROM partner_posts WHERE ${w.join(" AND ")} ORDER BY created_at DESC LIMIT 100`, ...a);
      const asked = new Set((await all(env, "SELECT post_id FROM partner_requests WHERE from_member = ?", m.id)).map(r => r.post_id));
      return json(200, { ok: true, items: rows.map(r => ({ ...boardOut(r), own: r.member_id === m.id, asked: asked.has(r.id) })), state: await state() });
    }
    if (p === "/" && M === "GET") {
      const posts = await all(env, "SELECT * FROM partner_posts WHERE member_id = ? AND status != 'deleted' ORDER BY created_at DESC LIMIT 50", m.id);
      const ids = posts.map(x => x.id);
      const got = ids.length ? await all(env, `SELECT r.*, x.company AS company, x.name AS name, x.email AS email FROM partner_requests r LEFT JOIN members x ON x.id = r.from_member WHERE r.post_id IN (${ids.map(() => "?").join(",")}) AND r.status != 'withdrawn' ORDER BY r.created_at DESC`, ...ids) : [];
      const reqs = [];
      for (const r of got) reqs.push({ post_id: r.post_id, id: r.id, message: r.message, status: r.status, created_at: r.created_at, company: r.status === "accepted" ? await supplierName(env, { company: r.company, name: r.name, email: r.email }) : "" });
      const sent = await all(env, "SELECT r.*, p.title AS p_title, p.kind AS p_kind, p.status AS p_status, p.expires_at AS p_exp FROM partner_requests r LEFT JOIN partner_posts p ON p.id = r.post_id WHERE r.from_member = ? ORDER BY r.created_at DESC LIMIT 50", m.id);
      return json(200, { ok: true, state: await state(),
        posts: posts.map(x => ({ ...mineOut(x), requests: reqs.filter(r => r.post_id === x.id).map(({ post_id, ...r }) => r) })),
        sent: sent.map(r => ({ id: r.id, post_id: r.post_id, title: r.p_status && r.p_status !== "deleted" ? r.p_title || "" : "", kind: r.p_kind || "", status: r.status, message: r.message, created_at: r.created_at, post_open: !!r.p_title && liveNow({ status: r.p_status, expires_at: r.p_exp }) })) });
    }
    if (p === "/" && M === "POST") {
      if (allow === 0) throw err(403, "plan", "الشراكات الصناعية متاحة في باقات العضوية (الأساسية فما فوق) / industrial partnerships come with the membership plans (Basic and above)", { plan: effPlan(m) });
      const used = await usedThisMonth(env, m.id);
      if (allow > 0 && used >= allow) throw err(429, "partners_limit", `استخدمت إعلانات هذا الشهر (${allow}) — يتجدد الرصيد أول الشهر / you used this month's posts (${allow}) — they renew on the 1st`, { allowance: allow, used });
      const x = checkPost(await readJson(request, 16384)); // a refused text costs nothing: the hourly limit counts valid posts only
      if (!(await rateOk(env, "ptpost|" + m.id, POSTS_PER_HOUR, 3600))) throw err(429, "rate_limited", "طلبات كثيرة، حاول بعد قليل / too many requests, try again later");
      const id = "pp-" + hex5(), t = now(), exp = x.closing ? dayEnd(x.closing) : iso(Date.now() + POST_DAYS * 864e5);
      await env.DB.prepare("INSERT INTO partner_posts (id, member_id, kind, title, body, needs, offers, sector, region, tender_ref, closing, status, created_at, updated_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)")
        .bind(id, m.id, x.kind, x.title, x.body, x.needs, x.offers, x.sector, x.region, x.tender_ref, x.closing, t, t, exp).run();
      await team(env, "ptnew-" + id, `إعلان شراكة جديد للمراجعة ${id}`, `new partnership post to review ${id}`,
        `إعلان «${KIND_NAME[x.kind][0]}» جديد بانتظار المراجعة: «${x.title}».\n\nافتح «شراكات صناعية» في لوحة الإدارة وانشره أو ارفضه مع ذكر السبب.`,
        `A new «${KIND_NAME[x.kind][1]}» post is waiting for review: «${x.title}».\n\nOpen «Industrial partnerships» in the admin panel and publish it, or reject it with a reason.`, COUNTRY.site + "/admin#partners");
      return json(201, { ok: true, post: mineOut(await first(env, "SELECT * FROM partner_posts WHERE id = ?", id)), state: await state() });
    }
    let mm = /^\/(pp-[0-9a-f]{10})$/.exec(p);
    if (mm && (M === "POST" || M === "DELETE")) {
      const x = await first(env, "SELECT * FROM partner_posts WHERE id = ? AND member_id = ?", mm[1], m.id);
      if (!x || x.status === "deleted") throw err(404, "not_found", "الإعلان غير موجود / post not found");
      if (M === "POST" && line((await readJson(request, 1024)).action, 20) !== "close") throw bad("action", "invalid_field", "action: close");
      const to = M === "DELETE" ? "deleted" : "closed";
      await env.DB.prepare("UPDATE partner_posts SET status = ?, updated_at = ? WHERE id = ?").bind(to, now(), x.id).run();
      return json(200, { ok: true, id: x.id, status: to });
    }
    mm = /^\/(pp-[0-9a-f]{10})\/request$/.exec(p);
    if (mm && M === "POST") {
      if (!paid) throw err(403, "plan", "طلبات الانضمام متاحة في باقات العضوية (الأساسية فما فوق) / join requests come with the membership plans (Basic and above)", { plan: effPlan(m) });
      const x = await first(env, "SELECT * FROM partner_posts WHERE id = ?", mm[1]);
      if (!x || !liveNow(x)) throw err(404, "not_found", "هذا الإعلان غير متاح / this post is not available");
      if (x.member_id === m.id) throw err(409, "own_post", "هذا إعلانك / this is your own post");
      const msg = lines((await readJson(request, 4096)).message, LIM.message[1]);
      if (msg.length < LIM.message[0]) throw bad("message", "invalid_field", "اكتب رسالة قصيرة: ماذا تقدّم شركتك لهذه الشراكة / write a short message: what your company brings to this partnership");
      checkText("message", msg);
      if (await first(env, "SELECT id FROM partner_requests WHERE post_id = ? AND from_member = ?", x.id, m.id)) throw err(409, "already_asked", "أرسلت طلباً لهذا الإعلان من قبل / you already asked to join this post");
      if (!(await rateOk(env, "ptreq|" + m.id, REQ_PER_DAY, 86400))) throw err(429, "rate_limited", `الحد ${REQ_PER_DAY} طلبات في اليوم / ${REQ_PER_DAY} requests a day`);
      const id = "pr-" + hex5(), t = now();
      await env.DB.prepare("INSERT INTO partner_requests (id, post_id, from_member, message, status, created_at) VALUES (?, ?, ?, ?, 'sent', ?) ON CONFLICT DO NOTHING").bind(id, x.id, m.id, msg, t).run();
      await tell(env, x.member_id, "ptask-" + id, "طلب انضمام جديد لإعلان الشراكة", "A new join request for your partnership post",
        `وصل طلب انضمام جديد لإعلانك «${x.title}».\n\nافتحه من «شراكات صناعية ← إعلاناتي وطلباتي» واقبله أو اعتذر عنه. اسم الشركة يظهر لك بعد القبول.`,
        `A new join request reached your post «${x.title}».\n\nOpen it in «Industrial partnerships → My posts & requests» and accept or decline it. The company's name shows once you accept.`);
      return json(201, { ok: true, request: { id, post_id: x.id, status: "sent", created_at: t } });
    }
    mm = /^\/requests\/(pr-[0-9a-f]{10})$/.exec(p);
    if (mm && M === "POST") {
      const act = line((await readJson(request, 1024)).action, 20);
      const r = await first(env, "SELECT r.*, p.member_id AS owner, p.title AS p_title, p.id AS p_id FROM partner_requests r JOIN partner_posts p ON p.id = r.post_id WHERE r.id = ?", mm[1]);
      if (!r) throw err(404, "not_found", "الطلب غير موجود / request not found");
      if (act === "withdraw") {
        if (r.from_member !== m.id) throw err(404, "not_found", "الطلب غير موجود / request not found");
        if (r.status !== "sent") throw err(409, "state", "هذا الطلب أُغلق / this request is already closed", { status: r.status });
        await env.DB.prepare("UPDATE partner_requests SET status = 'withdrawn', decided_at = ? WHERE id = ?").bind(now(), r.id).run();
        return json(200, { ok: true, id: r.id, status: "withdrawn" });
      }
      if (act !== "accept" && act !== "decline") throw bad("action", "invalid_field", "action: accept | decline | withdraw");
      if (r.owner !== m.id) throw err(404, "not_found", "الطلب غير موجود / request not found");
      if (r.status !== "sent") throw err(409, "state", "هذا الطلب أُغلق / this request is already closed", { status: r.status });
      const to = act === "accept" ? "accepted" : "declined";
      const ch = await env.DB.prepare("UPDATE partner_requests SET status = ?, decided_at = ? WHERE id = ? AND status = 'sent'").bind(to, now(), r.id).run();
      if (!ch.meta || !ch.meta.changes) throw err(409, "state", "هذا الطلب أُغلق / this request is already closed");
      if (to === "accepted") {
        await tell(env, r.from_member, "ptacc-" + r.id, "صاحب إعلان الشراكة وافق على طلبك", "The partnership poster accepted your request",
          `وافق صاحب الإعلان «${r.p_title}» على طلب انضمامك.\n\nسيتواصل فريق المنصة معكما ليعرّف كل طرف بالآخر.`,
          `The poster of «${r.p_title}» accepted your join request.\n\nThe platform team will contact you both to introduce you.`);
        const who = await all(env, "SELECT id, company, name, email FROM members WHERE id IN (?, ?)", r.owner, r.from_member);
        const nm = async id => { const x = who.find(w => w.id === id) || {}; return `${await supplierName(env, x)} <${x.email || "—"}>`; };
        const a = await nm(r.owner), b = await nm(r.from_member);
        await team(env, "ptintro-" + r.id, `عرّف شريكين ببعض ${r.id}`, `introduce two partners ${r.id}`,
          `وافق صاحب الإعلان «${r.p_title}» (${r.p_id}) على طلب انضمام. عرّف الطرفين ببعض:\n\nصاحب الإعلان: ${a}\nصاحب الطلب: ${b}\nرسالة الطلب: ${r.message}`,
          `The poster of «${r.p_title}» (${r.p_id}) accepted a join request. Introduce them:\n\nPoster: ${a}\nRequester: ${b}\nRequest message: ${r.message}`, COUNTRY.site + "/admin#partners");
      } else await tell(env, r.from_member, "ptdec-" + r.id, "صاحب إعلان الشراكة اعتذر عن طلبك", "The partnership poster declined your request",
        `اعتذر صاحب الإعلان «${r.p_title}» عن طلب انضمامك.\n\nفي «شراكات صناعية» إعلانات أخرى قد تناسب شركتك.`,
        `The poster of «${r.p_title}» declined your join request.\n\n«Industrial partnerships» has other posts that may suit your company.`);
      return json(200, { ok: true, id: r.id, status: to });
    }
    throw err(404, "not_found", "غير موجود / not found");
  } catch (e) { return errOut(e, "partners"); }
}

/* ---------- /admin (functions/_lib/admin.js calls these after its own checks; it writes the audit) ---------- */
const STATUSES = ["pending", "live", "rejected", "closed"];
export async function adminList(env, url) {
  if (!(await partnersStoreOn(env))) return { ok: true, available: false, on: false, items: [] };
  const st = line(url.searchParams.get("status"), 20), args = [];
  let where = "p.status != 'deleted'";
  if (STATUSES.includes(st)) { where += " AND p.status = ?"; args.push(st); }
  const rows = await all(env, `SELECT p.*, m.company AS m_company, m.name AS m_name, m.email AS m_email, m.plan AS m_plan,
    (SELECT COUNT(*) FROM partner_requests r WHERE r.post_id = p.id AND r.status != 'withdrawn') AS n_req,
    (SELECT COUNT(*) FROM partner_requests r WHERE r.post_id = p.id AND r.status = 'accepted') AS n_acc
    FROM partner_posts p LEFT JOIN members m ON m.id = p.member_id WHERE ${where} ORDER BY CASE p.status WHEN 'pending' THEN 0 ELSE 1 END, p.created_at DESC LIMIT 300`, ...args);
  const counts = {}; for (const s of STATUSES) counts[s] = 0;
  for (const r of await all(env, "SELECT status, COUNT(*) AS n FROM partner_posts WHERE status != 'deleted' GROUP BY status")) counts[r.status] = r.n;
  const t = now(), items = [];
  for (const r of rows) items.push({ ...boardOut(r), status: r.status, expired: r.status === "live" && String(r.expires_at) <= t, review_note: r.review_note, reviewed_by: r.reviewed_by, reviewed_at: r.reviewed_at,
    member: { company: await supplierName(env, { company: r.m_company, name: r.m_name, email: r.m_email }), email: r.m_email || "", plan: r.m_plan || "" }, requests: Number(r.n_req) || 0, accepted: Number(r.n_acc) || 0 });
  return { ok: true, available: true, on: await partnersOn(env), counts, kinds: KIND_NAME, items };
}
/* POST /partners/<id> {status: live | rejected | closed, note} — a rejection states its reason (the member sees it) */
export async function adminReview(env, actor, id, b) {
  const status = line(b.status, 20), note = line(b.note, LIM.note);
  if (!["live", "rejected", "closed"].includes(status)) throw bad("status", "invalid_field", "status: live | rejected | closed");
  if (status === "rejected" && note.length < 5) throw bad("note", "reason_required", "اكتب سبب الرفض (العضو يراه) / write why it is rejected (the member sees it)");
  if (!(await partnersStoreOn(env))) throw NO_STORE();
  if (!ID_RX.test(String(id))) throw err(404, "not_found", "الإعلان غير موجود / post not found");
  const x = await first(env, "SELECT * FROM partner_posts WHERE id = ?", id);
  if (!x || x.status === "deleted") throw err(404, "not_found", "الإعلان غير موجود / post not found");
  if (x.status === status) return { ok: true, unchanged: true, id, status };
  if (status === "live" && String(x.expires_at) <= now()) throw err(409, "expired", "انتهى موعد هذا الإعلان / this post has expired");
  const t = now();
  await env.DB.prepare("UPDATE partner_posts SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ? WHERE id = ?").bind(status, note, line(actor, 254), t, t, id).run();
  if (status === "live") await tell(env, x.member_id, "ptlive-" + id, "نُشر إعلان الشراكة الخاص بك", "Your partnership post is live",
    `راجع فريق المنصة إعلانك «${x.title}» ونشره في «شراكات صناعية».\n\nستصلك رسالة عند وصول أي طلب انضمام.`, `The platform team reviewed your post «${x.title}» and published it in «Industrial partnerships».\n\nYou will get an e-mail for every join request.`);
  if (status === "rejected") await tell(env, x.member_id, "ptrej-" + id, "لم يُنشر إعلان الشراكة الخاص بك", "Your partnership post was not published",
    `لم ينشر فريق المنصة إعلانك «${x.title}».\n\nالسبب: ${note}`, `The platform team did not publish your post «${x.title}».\n\nReason: ${note}`);
  return { ok: true, id, status, before: { status: x.status, title: x.title }, after: { status, ...(note ? { note } : {}) } };
}
/* POST /partners/switch {on: true | false} — the owner's switch */
export async function adminSwitch(env, actor, b) {
  if (typeof b.on !== "boolean") throw bad("on", "invalid_field", "on: true / false");
  if (!(await partnersStoreOn(env))) throw NO_STORE();
  const was = await partnersOn(env);
  await env.DB.prepare("INSERT INTO partner_settings (k, v, updated_at, updated_by) VALUES ('on', ?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at, updated_by = excluded.updated_by")
    .bind(b.on ? "1" : "0", now(), line(actor, 254)).run();
  return { ok: true, on: b.on, before: { on: was }, after: { on: b.on } };
}
