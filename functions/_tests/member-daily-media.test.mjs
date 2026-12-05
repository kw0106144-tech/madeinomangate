// The members' daily report carries every section of the daily update (owner 2026-12-05): besides tenders, RFQs, projects, news and
// awards, the upcoming exhibitions / conferences / forums (REAL.events) and the recent industry videos (MIGVIDS) that match the member,
// read from the site's own data files; and it runs every day even when GitHub's schedule fires late or not at all (the page gate's
// dailyTick, functions/_middleware.js). D1 = node:sqlite with every schema/*.sql; fetch is mocked (never a real e-mail).
import { test } from "node:test";
import assert from "node:assert/strict";
import { envOf, ORIGIN } from "./pay-helpers.mjs";
import { activatePlan } from "../_lib/auth.js";
import { setIndex } from "../_lib/lookup.js";
import { setOppsData } from "../_lib/opps.js";
import { memberDailyRun, setAwards, setMedia, media } from "../_lib/member-daily.js";
import { dailyTick, resetDailyTick, onRequest } from "../_middleware.js";

setIndex({ tenders: [], rfqs: [], projects: [], news: [], factories: [], products: [], zones: [] });
setOppsData({ v: "t", built: "2026-12-05", d: {} });
setAwards([]);

const REAL = { news: [], tenders: [], awards: [], events: [
  { id: "alu-expo-2026", name_ar: "معرض الألمنيوم والواجهات 2026", name_en: "Aluminium & Facades Expo 2026", start_date: "2026-12-20", end_date: "2026-12-22", city: "مسقط", venue: "مركز عُمان للمؤتمرات والمعارض", sector_ar: "المعادن", about_ar: "معرض لصناعة الألمنيوم", agenda_ar: ["الألمنيوم"] },
  { id: "alu-forum-2026", name_ar: "منتدى الألمنيوم الماضي", name_en: "Past Aluminium Forum", start_date: "2026-12-01", city: "مسقط", sector_ar: "المعادن", about_ar: "منتدى الألمنيوم" },
  { id: "food-expo-2027", name_ar: "معرض الأغذية 2027", name_en: "Food Expo 2027", start_date: "2027-02-01", city: "مسقط", sector_ar: "الأغذية", about_ar: "معرض للأغذية والمشروبات" }] };
const VIDS = [
  { id: "AbCdEf12345", title_ar: "جولة في مصنع ألمنيوم في صحار", title_en: "A tour of an aluminium plant in Sohar", channel: "قناة", date: "2026-12-03", category_ar: "مصانع وجولات", governorate: "شمال الباطنة" },
  { id: "OldVid12345", title_ar: "تقرير قديم عن الألمنيوم", title_en: "An old aluminium report", channel: "قناة", date: "2026-09-01", category_ar: "تقارير اقتصادية", governorate: "" }];
const FILES = { "/data/real.js": "/* data */\nwindow.REAL=" + JSON.stringify(REAL) + ";\nwindow.REAL_OPPALIAS={};\n", "/data/videos.js": "/* videos */\nwindow.MIGVIDS=" + JSON.stringify(VIDS) + ";\n" };
const ASSETS = { fetch: async r => { const p = new URL(r.url).pathname; return FILES[p] ? new Response(FILES[p], { status: 200 }) : new Response("", { status: 404 }); } };
const AT = (d, h, mi = 0) => Date.UTC(2026, 11, d, h - 4, mi);   // Oman time (UTC+4) on December 2026
const YEAR = "2099-01-01T00:00:00.000Z";

function net() {
  const mail = [], real = globalThis.fetch;
  globalThis.fetch = async (u, init = {}) => {
    if (String(u) === "https://api.resend.com/emails") { mail.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "re_" + mail.length }), { status: 200 }); }
    throw new Error("unexpected fetch " + u);
  };
  return { mail, restore() { globalThis.fetch = real; } };
}
async function member(env, email, plan, products) {
  await env.DB.prepare("INSERT INTO inquiries (id, ref, kind, name, company, email, email_key, governorate, plan, payload_json, created_at, updated_at) VALUES (?, ?, 'signup', 'أحمد', ?, ?, ?, 'MCT', ?, ?, ?, ?)")
    .bind("s" + Math.random().toString(36).slice(2, 10), "MOM-2026-8" + String(Math.floor(Math.random() * 1e5)).padStart(5, "0"), "شركة " + email, email, email, plan,
      JSON.stringify({ products, activity: products, governorate: "MCT", categories: ["steel"], company: "شركة " + email }), "2026-01-01T00:00:00Z", "2026-01-01T00:00:00Z").run();
  assert.equal((await activatePlan(env, email, plan, YEAR)).ok, true);
}

test("the site's events and videos are read from its own data files: upcoming events, videos with a date, the platform's own pages", async () => {
  setMedia(null);
  const md = await media({ ASSETS }, ORIGIN);
  assert.equal(md.events.length, 3); assert.equal(md.videos.length, 2);
  assert.equal(md.events[0].open_url, "/event.html#alu-expo-2026"); assert.equal(md.events[0].title_en, "Aluminium & Facades Expo 2026");
  assert.equal(md.videos[0].open_url, "/videos.html");
  assert.ok(!JSON.stringify(md).includes("youtube.com"), "never the source's link");
  setMedia(null);
  assert.deepEqual(await media({ ASSETS: { fetch: async () => new Response("", { status: 404 }) } }, ORIGIN), { events: [], videos: [] }, "unreadable → empty, never an error");
  setMedia(null);
});

test("the daily report lists the matching upcoming events and recent videos, once, with the English title in the English part", async () => {
  setMedia(null);
  const env = envOf({ RESEND_API_KEY: "re_test_dummy", ASSETS }), n = net();
  try {
    await member(env, "alu@alu-media.om", "basic", "ألمنيوم");
    const r = await memberDailyRun(env, ORIGIN, AT(5, 10, 30));
    assert.equal(r.body.sent, 1);
    const m = n.mail.pop();
    assert.match(m.text, /معارض ومؤتمرات ومنتديات قادمة:/); assert.match(m.text, /معرض الألمنيوم والواجهات 2026/); assert.match(m.text, /event\.html#alu-expo-2026/);
    assert.match(m.text, /مرئيات ولقاءات صناعية:/); assert.match(m.text, /جولة في مصنع ألمنيوم في صحار/); assert.match(m.text, /videos\.html/);
    assert.match(m.text, /Upcoming exhibitions, conferences and forums:/); assert.match(m.text, /Aluminium & Facades Expo 2026/); assert.match(m.text, /A tour of an aluminium plant in Sohar/);
    assert.doesNotMatch(m.text, /منتدى الألمنيوم الماضي/, "an event that has started is not announced");
    assert.doesNotMatch(m.text, /تقرير قديم عن الألمنيوم/, "a video older than MDAILY.videoDays is not news");
    assert.doesNotMatch(m.text, /معرض الأغذية/, "an event that does not match his activity");
    /* the next day: nothing new → no e-mail (the same event and video are never sent twice) */
    const next = await memberDailyRun(env, ORIGIN, AT(6, 10, 30));
    assert.equal(next.body.sent, 0); assert.equal(next.body.nothing_new, 1);
  } finally { n.restore(); setMedia(null); }
});

test("the page gate starts the daily report from 10:00 Oman when GitHub's schedule did not, once a day per member", async () => {
  setMedia(null); resetDailyTick();
  const env = envOf({ RESEND_API_KEY: "re_test_dummy", ASSETS }), n = net();
  try {
    await member(env, "tick1@alu-tick.om", "basic", "ألمنيوم");
    await member(env, "tick2@alu-tick.om", "premium", "ألمنيوم");
    assert.equal(await dailyTick(env, ORIGIN, AT(5, 9, 50)), null, "never before 10:00 Oman");
    assert.equal(n.mail.length, 0);
    const b = await dailyTick(env, ORIGIN, AT(5, 10, 5));
    assert.equal(b.sent, 2); assert.equal(b.more, false); assert.equal(n.mail.length, 2);
    assert.equal(await dailyTick(env, ORIGIN, AT(5, 11, 0)), null, "the day is done in this isolate: no more D1 work");
    resetDailyTick();
    assert.equal((await dailyTick(env, ORIGIN, AT(5, 12, 0))).members, 0, "another isolate: nobody left, nobody gets a second e-mail");
    assert.equal(n.mail.length, 2);
    /* a page answered by the gate starts it in the background (context.waitUntil), never in the visitor's way */
    resetDailyTick();
    const waits = [];
    const res = await onRequest({ request: new Request("https://www.madeinomangate.com/news/", { headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/120", "Accept-Language": "ar" } }),
      env: { ...env, RESEND_API_KEY: "re_test_dummy" }, next: async () => new Response("<!doctype html><title>x</title>", { status: 200, headers: { "Content-Type": "text/html" } }), waitUntil: p => waits.push(p) });
    assert.equal(res.status, 200);
    assert.ok(waits.length >= 2, "the follow-up tick and the daily tick were started in the background");
    await Promise.all(waits);
    assert.equal(n.mail.length, 2, "idempotent: today's reports were already sent");
  } finally { n.restore(); setMedia(null); resetDailyTick(); }
});
