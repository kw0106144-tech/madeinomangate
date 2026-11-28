/* «حماية الموقع» on the server (owner 2026-11-26, like Made in Egypt Gate):
   - record(): POST /api/ev/guard {t, p} from data/guard.js — the kind of attempt and the page path, counted in D1 guard_hits per day,
     browser family and keyed daily visitor hash (no IP stored); 30 reports / network / hour.
   - blocked(): what functions/_middleware.js turns away (site-copying programs, exploit scanners) is counted the same way.
   - the owner (TEAM_EMAIL, default info@madeinomangate.com) gets one summary e-mail at most once an hour while attempts come in. */
import { now, line, ipHash, rateOk } from "./db.js";
import { sendMail, bilingual, mailOn } from "./mail.js";
import { NAMES as N } from "./names.js";

export const KINDS = Object.freeze(["save", "source", "devtools_key", "devtools_open", "save_image", "copier", "probe"]);
const KIND_AR = { save: "حفظ الصفحة (Ctrl+S)", source: "عرض كود الصفحة (Ctrl+U)", devtools_key: "اختصار أدوات المطوّر (F12)", devtools_open: "فتح أدوات المطوّر",
  save_image: ("حفظ صورة أو كليك يمين على " + N.assistant.ar + " / " + N.advisor.ar), copier: "برنامج نسخ مواقع (اتمنع)", probe: "محاولة اختراق / بحث عن ملفات سرية (اتمنعت)" };
const KIND_EN = { save: "Save page (Ctrl+S)", source: "View source (Ctrl+U)", devtools_key: "Developer-tools shortcut (F12)", devtools_open: "Developer tools opened",
  save_image: ("Save image / right-click on " + N.assistant.en + " or " + N.advisor.en), copier: "Site-copying program (blocked)", probe: "Exploit scan / secret-file probe (blocked)" };
const MAIL_EVERY_MS = 3600000;
const dayUae = (ms = Date.now()) => new Date(ms + 4 * 3600000).toISOString().slice(0, 10);

export function uaFamily(ua) {
  ua = String(ua || "");
  const tool = /(HTTrack|WebCopier|SiteSucker|Wget|WebZIP|Offline Explorer|Teleport|WebReaper|BlackWidow|WebStripper|SiteSnagger|scrapy|python-requests|Go-http-client|libwww-perl|Java\/|okhttp|aiohttp|httpx|node-fetch|axios|curl)/i.exec(ua);
  if (tool) return tool[1];
  const b = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
  const o = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return b + (o ? " · " + o : "");
}
const cleanPath = p => line(String(p || "/").split(/[?#]/)[0], 120) || "/";

async function store(env, request, kind, page) {
  if (!env || !env.DB) return false;
  const t = now(), vis = (await ipHash(request, env)).slice(0, 16);
  try {
    await env.DB.prepare("INSERT INTO guard_hits (day, kind, page, ua, vis, n, first_at, last_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT(day, kind, page, ua, vis) DO UPDATE SET n = n + 1, last_at = excluded.last_at")
      .bind(dayUae(), kind, cleanPath(page), uaFamily(request.headers.get("User-Agent")), vis, t, t).run();
    return true;
  } catch (e) { return false; } /* no table yet: the next deploy creates it */
}

/* one summary e-mail an hour at most, of what came in since the last one */
export async function maybeMail(env, nowMs = Date.now()) {
  if (!env || !env.DB || !mailOn(env)) return { sent: false, why: "off" };
  let last = 0; try { const r = await env.DB.prepare("SELECT v FROM mqa_meta WHERE k = 'guard_mail_at'").first("v"); last = Date.parse(r || "") || 0; } catch (e) { return { sent: false, why: "db" }; }
  if (nowMs - last < MAIL_EVERY_MS) return { sent: false, why: "wait" };
  const since = new Date(last || nowMs - 24 * 3600000).toISOString();
  const rows = (await env.DB.prepare("SELECT kind, page, ua, vis, n FROM guard_hits WHERE last_at > ? ORDER BY last_at DESC LIMIT 500").bind(since).all()).results || [];
  if (!rows.length) return { sent: false, why: "none" };
  /* claim the hour first, so two requests at once do not both send */
  const claim = await env.DB.prepare("INSERT INTO mqa_meta (k, v) VALUES ('guard_mail_at', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v WHERE mqa_meta.v = ?")
    .bind(new Date(nowMs).toISOString(), last ? new Date(last).toISOString() : "").run().catch(() => null);
  if (!(claim && claim.meta && claim.meta.changes === 1)) return { sent: false, why: "raced" };
  const byKind = {}, pages = {}, visitors = new Set(), tools = {};
  for (const r of rows) { byKind[r.kind] = (byKind[r.kind] || 0) + r.n; pages[r.page] = (pages[r.page] || 0) + r.n; visitors.add(r.vis); if (r.kind === "copier" || r.kind === "probe") tools[r.ua] = (tools[r.ua] || 0) + r.n; }
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const ar = "تنبيه حماية الموقع — منصة صنع في عمان\n\nمن آخر تنبيه حصلت المحاولات دي (" + visitors.size + " زائر مختلف تقريباً):\n"
    + top(byKind).map(([k, n]) => "• " + (KIND_AR[k] || k) + ": " + n).join("\n")
    + "\n\nأكتر الصفحات:\n" + top(pages).map(([p, n]) => "• " + p + ": " + n).join("\n")
    + (Object.keys(tools).length ? "\n\nالبرامج اللي اتمنعت:\n" + top(tools).map(([u, n]) => "• " + u + ": " + n).join("\n") : "")
    + "\n\nالحفظ وعرض الكود وأدوات المطوّر اتقفلوا في الصفحة، وبرامج النسخ وأدوات الاختراق اترفضت قبل ما توصل للموقع. ما بنسجلش عناوين IP.";
  const en = "Site protection alert — Made in Oman Gate\n\nSince the last alert (about " + visitors.size + " different visitors):\n"
    + top(byKind).map(([k, n]) => "• " + (KIND_EN[k] || k) + ": " + n).join("\n")
    + "\n\nTop pages:\n" + top(pages).map(([p, n]) => "• " + p + ": " + n).join("\n")
    + (Object.keys(tools).length ? "\n\nBlocked programs:\n" + top(tools).map(([u, n]) => "• " + u + ": " + n).join("\n") : "")
    + "\n\nSaving, view-source and developer tools were stopped on the page; copying programs and exploit scanners were refused before reaching the site. No IP addresses are stored.";
  const to = String(env.TEAM_EMAIL || "info@madeinomangate.com").trim();
  const r = await sendMail(env, { to, id: "guard-" + new Date(nowMs).toISOString().slice(0, 13), subject: "تنبيه حماية الموقع / Site protection alert — Made in Oman Gate",
    ...bilingual({ lang: "ar", ar, en, footAr: "منصة صنع في عمان · حماية الموقع", footEn: "Made in Oman Gate · site protection" }) });
  return { sent: !!r.sent, why: r.sent ? "" : r.error };
}

export async function record(env, request, body, wait) {
  const kind = String((body && body.t) || "");
  if (KINDS.indexOf(kind) < 0 || kind === "copier" || kind === "probe") return { status: 400, json: { error: "bad kind", code: "bad_kind" } };
  if (!(await rateOk(env, "guard|" + await ipHash(request, env), 30, 3600).catch(() => true))) return { status: 429, json: { ok: false, code: "rate_limited" } };
  const ok = await store(env, request, kind, body && body.p);
  if (ok && wait) wait(maybeMail(env).catch(() => null));
  return { status: 200, json: { ok } };
}

export async function blocked(env, request, kind, wait) {
  if (!env || !env.DB) return;
  const run = async () => {
    if (!(await rateOk(env, "gblk|" + await ipHash(request, env), 20, 3600).catch(() => false))) return;
    if (await store(env, request, kind, new URL(request.url).pathname)) await maybeMail(env).catch(() => null);
  };
  if (wait) wait(run().catch(() => null)); else await run().catch(() => null);
}
