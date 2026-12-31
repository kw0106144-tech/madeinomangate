// node --test functions/_tests/*.test.mjs — «شراكات صناعية» (functions/_lib/partners.js, schema/partners.sql; owner 2026-12-31, the board of
// Made in Egypt Gate). The owner's switch ships OFF (503 feature_off); the team reviews every post from /admin (audited); the board never
// shows the company; no contacts and no promised returns in any text; the plan's posts a month; an accepted request e-mails the team both
// companies to introduce them. D1 = node:sqlite with every schema/*.sql (twice); Resend mocked (any other fetch throws): no real e-mail.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { envOf, ORIGIN } from "./pay-helpers.mjs";
import { handleAuth, activatePlan } from "../_lib/auth.js";
import { handleAdmin } from "../_lib/admin.js";
import { onRequest as partnersRoute } from "../api/me/partners/[[path]].js";
import { RETURNS_RX, tenderRef, toAscii, dayEnd, POSTS_A_MONTH, COUNTRY } from "../_lib/partners.js";

const P = "/api/me/partners", A = "/api/me/admin/partners", YEAR = new Date(Date.now() + 365 * 864e5).toISOString(), ADMIN = "owner@madeinomangate.com";
function net() {
  const mail = [], real = globalThis.fetch;
  globalThis.fetch = async (u, init = {}) => {
    if (String(u) === "https://api.resend.com/emails") { mail.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "re_" + mail.length }), { status: 200 }); }
    throw new Error("unexpected fetch " + u);
  };
  return { mail, restore() { globalThis.fetch = real; }, to(a) { return mail.filter(m => m.to[0] === a); } };
}
const rq = (path, { method = "GET", token, body, headers = {} } = {}) => new Request(ORIGIN + path, { method,
  headers: { "CF-Connecting-IP": "203.0.113.9", ...(token ? { Authorization: "Bearer " + token } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
  body: body === undefined ? undefined : JSON.stringify(body) });
const J = async r => ({ status: r.status, j: await r.clone().json().catch(() => null), r });
const api = (env, method, path, o = {}) => (path.startsWith("/api/me/admin") ? handleAdmin(rq(path, { method, ...o }), env) : partnersRoute({ request: rq(path, { method, ...o }), env })).then(J);
const fresh = () => envOf({ RESEND_API_KEY: "re_test_dummy", ADMIN_EMAILS: ADMIN });
async function signIn(env, n, email) {
  await handleAuth(rq("/api/auth/request", { method: "POST", body: { email, lang: "ar" } }), env);
  const code = (/\b(\d{6})\b/.exec(n.mail[n.mail.length - 1].text) || [])[1];
  return (await (await handleAuth(rq("/api/auth/verify", { method: "POST", body: { email, code } }), env)).json()).token;
}
async function member(env, n, email, plan, company) {
  assert.equal((await activatePlan(env, email, plan, YEAR)).ok, true);
  if (company) await env.DB.prepare("UPDATE members SET company = ? WHERE email = ?").bind(company, email).run();
  return signIn(env, n, email);
}
const on = (env, adm) => api(env, "POST", A + "/switch", { token: adm, body: { on: true } });
const POST = { kind: "tender_alliance", title: "تحالف لمناقصة توريد كابلات ومحولات", body: "لدينا الكابلات ونبحث عن مصنع محولات يدخل معنا هذه المناقصة بالبنود التي لا ننتجها.",
  needs: "محولات توزيع 500 ك.ف.أ", offers: "كابلات جهد منخفض ومتوسط", sector: "steel", region: "MCT", tender_ref: "/opportunity#et-2026-1234" };

test("schema/partners.sql: additive and idempotent, three tables; the switch ships OFF; the public state is cacheable", async () => {
  const sql = readFileSync(new URL("../../schema/partners.sql", import.meta.url), "utf8").split("\n").filter(l => !/^\s*--/.test(l)).join("\n");
  assert.doesNotMatch(sql, /\b(DROP|DELETE|UPDATE|REPLACE|ALTER|INSERT)\b/i);
  assert.equal((sql.match(/CREATE TABLE IF NOT EXISTS/g) || []).length, 3);
  const env = fresh(), n = net();
  try {
    const st = await api(env, "GET", P + "/state");
    assert.equal(st.status, 200); assert.equal(st.j.on, false);
    assert.match(st.r.headers.get("Cache-Control"), /public, max-age=300/);
    assert.equal(st.j.regions.length, 11); assert.deepEqual(st.j.regions[0], ["MCT", "مسقط", "Muscat"]);
    assert.ok(st.j.kinds.some(k => k[0] === "tender_alliance"));
    const tk = await member(env, n, "a@factory-one.om", "premium");
    const off = await api(env, "GET", P + "/board", { token: tk });
    assert.equal(off.status, 503); assert.equal(off.j.code, "feature_off");
    assert.equal((await api(env, "POST", P, { token: tk, body: POST })).j.code, "feature_off");
    /* without the tables: partners_off, and the state says off */
    const bare = envOf({ RESEND_API_KEY: "re_test_dummy" }); bare.DB.db.exec("DROP TABLE partner_posts");
    assert.equal((await api(bare, "GET", P + "/board", { token: tk })).j.code, "partners_off");
    assert.equal((await api(bare, "GET", P + "/state")).j.on, false);
    /* only an admin mailbox sets the switch, and it is audited */
    assert.equal((await api(env, "POST", A + "/switch", { token: tk, body: { on: true } })).status, 403);
    const adm = await signIn(env, n, ADMIN);
    assert.equal((await api(env, "POST", A + "/switch", { token: adm, body: { on: "yes" } })).status, 400);
    assert.equal((await on(env, adm)).j.on, true);
    assert.equal((await api(env, "GET", P + "/state")).j.on, true);
    assert.equal((await api(env, "GET", P + "/board")).status, 401);
    const au = env.DB.rows("SELECT * FROM admin_audit WHERE action = 'partners_switch'");
    assert.equal(au.length, 1); assert.equal(au[0].actor, ADMIN); assert.match(au[0].after_json, /"on":true/);
  } finally { n.restore(); }
});

test("a post waits for the team; the board shows it once live, without the company; the team is e-mailed; the review is audited", async () => {
  const env = fresh(), n = net();
  try {
    const adm = await signIn(env, n, ADMIN); await on(env, adm);
    const a = await member(env, n, "cables@factory-one.om", "premium", "مصنع الكابلات العماني"), b = await member(env, n, "buyer@factory-two.om", "basic", "شركة المحولات");
    n.mail.length = 0;
    const r = await api(env, "POST", P, { token: a, body: POST });
    assert.equal(r.status, 201); assert.equal(r.j.post.status, "pending"); assert.equal(r.j.state.used, 1); assert.equal(r.j.state.allowance, 5);
    assert.equal(r.j.post.tender_ref, "/opportunity#et-2026-1234");
    const alert = n.to(ADMIN).find(m => /إعلان شراكة جديد/.test(m.subject)); assert.ok(alert); assert.match(alert.text, /admin#partners/);
    assert.equal((await api(env, "GET", P + "/board", { token: b })).j.items.length, 0);
    const q = await api(env, "GET", A + "?status=pending", { token: adm });
    assert.equal(q.status, 200); assert.equal(q.j.items.length, 1); assert.equal(q.j.items[0].member.company, "مصنع الكابلات العماني"); assert.equal(q.j.counts.pending, 1);
    const id = r.j.post.id;
    assert.equal((await api(env, "POST", A + "/" + id, { token: adm, body: { status: "rejected", note: "x" } })).j.code, "reason_required");
    assert.equal((await api(env, "POST", A + "/" + id, { token: b, body: { status: "live" } })).status, 403);
    n.mail.length = 0;
    assert.equal((await api(env, "POST", A + "/" + id, { token: adm, body: { status: "live" } })).j.status, "live");
    assert.ok(n.to("cables@factory-one.om").some(m => /نُشر إعلان الشراكة/.test(m.subject)));
    const board = await api(env, "GET", P + "/board", { token: b });
    assert.equal(board.j.items.length, 1);
    assert.doesNotMatch(JSON.stringify(board.j), /مصنع الكابلات|cables@|member_id|"company"/); // never the company, the e-mail or the member id
    assert.equal(board.j.items[0].own, false); assert.equal(board.j.items[0].asked, false); assert.equal(board.j.items[0].region, "MCT");
    assert.equal((await api(env, "GET", P + "/board?kind=capacity_offer", { token: b })).j.items.length, 0);
    assert.equal((await api(env, "GET", P + "/board?region=DHO", { token: b })).j.items.length, 0);
    assert.equal((await api(env, "GET", P + "/board?sector=steel&region=MCT", { token: b })).j.items.length, 1);
    assert.equal((await api(env, "GET", P + "/board?q=" + encodeURIComponent("محولات"), { token: b })).j.items.length, 1);
    assert.equal((await api(env, "GET", P + "/board", { token: a })).j.items[0].own, true);
    /* a rejection carries its reason to the member; the team closes a live post */
    const r2 = await api(env, "POST", P, { token: a, body: { ...POST, title: "شريك توسعة لخط إنتاج جديد", kind: "expansion", tender_ref: "" } });
    n.mail.length = 0;
    assert.equal((await api(env, "POST", A + "/" + r2.j.post.id, { token: adm, body: { status: "rejected", note: "الإعلان غير واضح، أضف الكميات" } })).j.status, "rejected");
    assert.match(n.to("cables@factory-one.om")[0].text, /أضف الكميات/);
    const mine = await api(env, "GET", P, { token: a });
    assert.equal(mine.j.posts.find(x => x.id === r2.j.post.id).review_note, "الإعلان غير واضح، أضف الكميات");
    assert.equal((await api(env, "POST", A + "/" + id, { token: adm, body: { status: "closed" } })).j.status, "closed");
    assert.equal((await api(env, "GET", P + "/board", { token: b })).j.items.length, 0);
    const au = env.DB.rows("SELECT * FROM admin_audit WHERE action = 'partners_review' ORDER BY id");
    assert.equal(au.length, 3); assert.equal(au[0].target, id); assert.match(au[0].before_json, /pending/); assert.match(au[0].after_json, /live/);
  } finally { n.restore(); }
});

test("contacts, links and promised returns are refused; another site's link is not a tender reference; a past deadline is refused", async () => {
  const env = fresh(), n = net();
  try {
    const adm = await signIn(env, n, ADMIN); await on(env, adm);
    const a = await member(env, n, "s@factory-three.om", "strategic");
    for (const [field, v, code] of [["body", "اتصلوا بنا على 96891234567 لنتفق على الشراكة بسرعة وكل التفاصيل", "contact_in_text"], ["offers", "sales@cables-oman.com", "contact_in_text"],
      ["needs", "تفاصيل أكثر على www.example-factory.com", "contact_in_text"], ["body", "شراكة في مصنع ألبان بعائد سنوي 40% مضمون للشريك وأرباح شهرية ثابتة لكل المستثمرين", "no_returns"], ["needs", "أرباح مضمونة", "no_returns"],
      ["title", "عائد ٣٠٪ سنوياً للشريك الجديد", "no_returns"]]) {
      const r = await api(env, "POST", P, { token: a, body: { ...POST, [field]: v } });
      assert.equal(r.status, 400, field + " " + v); assert.equal(r.j.code, code, v); assert.equal(r.j.field, field);
    }
    const r = await api(env, "POST", P, { token: a, body: { ...POST, tender_ref: "https://other.example.com/opportunity#x1" } });
    assert.equal(r.status, 400); assert.equal(r.j.field, "tender_ref");
    assert.equal((await api(env, "POST", P, { token: a, body: { ...POST, closing: "2001-01-01" } })).j.field, "closing");
    assert.equal((await api(env, "POST", P, { token: a, body: { ...POST, region: "XXX" } })).j.field, "region");
    assert.equal((await api(env, "POST", P, { token: a, body: { ...POST, title: "قصير" } })).j.field, "title");
    assert.equal((await api(env, "POST", P, { token: a, headers: { Origin: "https://evil.example" }, body: POST })).status, 403);
    /* a closing day: the post ends at the end of that day in Oman */
    const day = new Date(Date.now() + 10 * 864e5 + 4 * 36e5).toISOString().slice(0, 10);
    const ok = await api(env, "POST", P, { token: a, body: { ...POST, closing: day } });
    assert.equal(ok.status, 201); assert.equal(ok.j.post.expires_at, dayEnd(day)); assert.equal(dayEnd("2027-01-20"), "2027-01-20T19:59:59.000Z");
    const noDay = await api(env, "POST", P, { token: a, body: { ...POST, title: "تحالف ثان لمناقصة محطات" } });
    assert.ok(Math.abs(Date.parse(noDay.j.post.expires_at) - Date.now() - 60 * 864e5) < 6e4); // 60 days without a closing day
    assert.equal(env.DB.rows("SELECT COUNT(*) AS n FROM partner_posts")[0].n, 2); // nothing refused was stored
  } finally { n.restore(); }
});

test("the plan: profile → 403 plan and a locked board; basic 2 a month → the third is 429; the limits are the config's", async () => {
  const env = fresh(), n = net();
  try {
    const adm = await signIn(env, n, ADMIN); await on(env, adm);
    const pr = await member(env, n, "profile@factory-four.om", "profile");
    assert.equal((await api(env, "POST", P, { token: pr, body: POST })).j.code, "plan");
    const locked = await api(env, "GET", P + "/board", { token: pr });
    assert.equal(locked.j.locked, true); assert.equal(locked.j.items, undefined);
    const bs = await member(env, n, "basic@factory-five.om", "basic");
    assert.equal((await api(env, "POST", P, { token: bs, body: POST })).status, 201);
    assert.equal((await api(env, "POST", P, { token: bs, body: { ...POST, title: "تحالف ثان لمناقصة محطات" } })).status, 201);
    const third = await api(env, "POST", P, { token: bs, body: { ...POST, title: "تحالف ثالث لمناقصة مختلفة" } });
    assert.equal(third.status, 429); assert.equal(third.j.code, "partners_limit");
    const cfg = JSON.parse(readFileSync(new URL("../../config/plans.json", import.meta.url), "utf8")).plans;
    assert.deepEqual(Object.fromEntries(cfg.map(p => [p.key, p.partners])), { profile: 0, basic: 2, premium: 5, partner: 15, strategic: 50 });
    for (const p of cfg) assert.equal(POSTS_A_MONTH[p.key], p.partners);
    /* an admin mailbox without a plan has no board of its own */
    assert.equal((await api(env, "GET", P + "/board", { token: adm })).j.locked, true);
  } finally { n.restore(); }
});

test("ask → the poster sees the message without the name → accept → the requester is told, the team gets both companies", async () => {
  const env = fresh(), n = net();
  try {
    const adm = await signIn(env, n, ADMIN); await on(env, adm);
    const a = await member(env, n, "poster@poster-co.om", "premium", "شركة صاحب الإعلان"), b = await member(env, n, "asker@asker-co.om", "premium", "شركة طالب الانضمام");
    const pr = await member(env, n, "p2@profile-co.om", "profile");
    const id = (await api(env, "POST", P, { token: a, body: POST })).j.post.id, MSG = "لدينا خط محولات جاهز ونستطيع تغطية هذه البنود";
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: MSG } })).status, 404); // not live yet
    await api(env, "POST", A + "/" + id, { token: adm, body: { status: "live" } });
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: a, body: { message: "هذا إعلاني ولا أطلب الانضمام" } })).j.code, "own_post");
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: pr, body: { message: MSG } })).j.code, "plan");
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: "واتساب 91234567 ونتفق" } })).j.code, "contact_in_text");
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: "ربح 25 في المية" } })).j.code, "no_returns");
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: "قصير" } })).j.field, "message");
    n.mail.length = 0;
    const r = await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: MSG } });
    assert.equal(r.status, 201);
    const told = n.to("poster@poster-co.om"); assert.equal(told.length, 1); assert.match(told[0].subject, /طلب انضمام/);
    assert.doesNotMatch(told[0].text, /طالب الانضمام|asker@/); // the poster is told without the requester's name
    assert.equal((await api(env, "POST", `${P}/${id}/request`, { token: b, body: { message: "مرة أخرى لنفس الإعلان نفسه" } })).j.code, "already_asked");
    assert.equal((await api(env, "GET", P + "/board", { token: b })).j.items[0].asked, true);
    let mine = await api(env, "GET", P, { token: a });
    assert.equal(mine.j.posts[0].requests.length, 1); assert.equal(mine.j.posts[0].requests[0].company, ""); assert.equal(mine.j.posts[0].requests[0].message, MSG);
    assert.doesNotMatch(JSON.stringify(mine.j), /طالب الانضمام|asker@/);
    const rid = r.j.request.id;
    assert.equal((await api(env, "POST", `${P}/requests/${rid}`, { token: b, body: { action: "accept" } })).status, 404); // only the poster decides
    n.mail.length = 0;
    assert.equal((await api(env, "POST", `${P}/requests/${rid}`, { token: a, body: { action: "accept" } })).j.status, "accepted");
    assert.ok(n.to("asker@asker-co.om").some(m => /وافق/.test(m.subject)));
    const intro = n.to(ADMIN).find(m => /عرّف شريكين/.test(m.subject));
    assert.ok(intro); assert.match(intro.text, /شركة صاحب الإعلان/); assert.match(intro.text, /شركة طالب الانضمام/); assert.match(intro.text, /asker@asker-co\.om/);
    mine = await api(env, "GET", P, { token: a });
    assert.equal(mine.j.posts[0].requests[0].company, "شركة طالب الانضمام");
    assert.equal((await api(env, "GET", P, { token: b })).j.sent[0].status, "accepted");
    assert.equal((await api(env, "POST", `${P}/requests/${rid}`, { token: a, body: { action: "decline" } })).status, 409);
    /* decline → the requester is told; withdraw while sent */
    const c = await member(env, n, "third@third-co.om", "basic");
    const r2 = await api(env, "POST", `${P}/${id}/request`, { token: c, body: { message: "نصنع محولات صغيرة ونستطيع المشاركة" } });
    n.mail.length = 0;
    assert.equal((await api(env, "POST", `${P}/requests/${r2.j.request.id}`, { token: a, body: { action: "decline" } })).j.status, "declined");
    assert.ok(n.to("third@third-co.om").some(m => /اعتذر/.test(m.subject)));
    const d = await member(env, n, "fourth@fourth-co.om", "basic");
    const r3 = await api(env, "POST", `${P}/${id}/request`, { token: d, body: { message: "نوفر محولات ونريد الانضمام" } });
    assert.equal((await api(env, "POST", `${P}/requests/${r3.j.request.id}`, { token: a, body: { action: "withdraw" } })).status, 404);
    assert.equal((await api(env, "POST", `${P}/requests/${r3.j.request.id}`, { token: d, body: { action: "withdraw" } })).j.status, "withdrawn");
    assert.equal((await api(env, "POST", `${P}/requests/${r3.j.request.id}`, { token: d, body: { action: "withdraw" } })).status, 409);
  } finally { n.restore(); }
});

test("close and delete my own post; another member's id is not found", async () => {
  const env = fresh(), n = net();
  try {
    const adm = await signIn(env, n, ADMIN); await on(env, adm);
    const a = await member(env, n, "d1@own-co.om", "premium"), b = await member(env, n, "d2@other-co.om", "premium");
    const id = (await api(env, "POST", P, { token: a, body: POST })).j.post.id;
    assert.equal((await api(env, "DELETE", `${P}/${id}`, { token: b })).status, 404);
    assert.equal((await api(env, "POST", `${P}/${id}`, { token: a, body: { action: "other" } })).status, 400);
    assert.equal((await api(env, "POST", `${P}/${id}`, { token: a, body: { action: "close" } })).j.status, "closed");
    assert.equal((await api(env, "DELETE", `${P}/${id}`, { token: a })).j.status, "deleted");
    assert.equal((await api(env, "GET", P, { token: a })).j.posts.length, 0);
    assert.equal((await api(env, "GET", A, { token: adm })).j.items.length, 0);
  } finally { n.restore(); }
});

test("RETURNS_RX catches promised returns, not ordinary numbers; tenderRef keeps this site's tender / RFQ / project pages only", () => {
  for (const s of ["عائد متوقع 30-50% سنوياً", "ROI 40%", "أرباح مضمونة", "20% أرباح شهرية", "guaranteed return", "ربح 25 في المية"]) assert.ok(RETURNS_RX.test(toAscii(s)), s);
  for (const s of ["محولات 500 ك.ف.أ", "خصم 10% على الكميات الكبيرة", "نسبة المكون المحلي 40%", "طاقة 70% متاحة"]) assert.ok(!RETURNS_RX.test(toAscii(s)), s);
  assert.equal(tenderRef("https://www.madeinomangate.com/opportunity#ET-2026-1\"onclick=x"), null);
  assert.equal(tenderRef("https://www.madeinomangate.com/opportunity#ET-2026-1"), "/opportunity#et-2026-1");
  assert.equal(tenderRef("https://madeinomangate.com/opportunity.html#in3"), "/opportunity#in3");
  assert.equal(tenderRef("/opportunity?lang=en#md4"), "/opportunity#md4");
  assert.equal(tenderRef("/project#P12"), "/project#P12");
  assert.equal(tenderRef("https://evil.example/opportunity#x"), null);
  assert.equal(tenderRef("/admin#partners"), null);
  assert.equal(tenderRef("/opportunity"), null);
  assert.equal(tenderRef(""), "");
  assert.equal(COUNTRY.tz, 4); assert.equal(COUNTRY.currency, "OMR");
});
