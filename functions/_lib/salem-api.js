// The /api/salem/* router (functions/api/salem/[[path]].js) — Salem, the business-development advisor of the partner / strategic members (functions/_lib/salem*.js).
// More specific than functions/api/[[path]].js, so Pages routes these paths here first.
//   GET  /api/salem/health                      → {ok, db, anam, mail}   (booleans only)
//   POST /api/salem/session  {lang}             → {sessionToken, persona, ctx, max_session_sec}   (salem.js)
//   GET  /api/salem/profile · POST /api/salem/profile {…}                                        (salem-profile.js)
//   POST /api/salem/mail/draft · /mail/approve · /mail/send                                       (salem-mail.js)
//   POST /api/salem/lookup {section, query, …}  → the platform's data with the full records (salem-lookup.js: tool secret or member)
//   POST /api/salem/daily-run (public, idempotent) · GET /api/salem/daily-stop?m&k              (salem-daily.js)
// All but health need a signed-in partner / strategic member (Bearer); POSTs must come from this site (Origin) when a browser sends them.
import { json, errOut, readJson, sameOrigin, ApiError, rateOk, keyHash } from "./db.js";
import { salemSession, salemMember } from "./salem.js";
import { saveProfile, readProfileRow, profileOut, StoreOff } from "./salem-profile.js";
import { mailDraft, mailApprove, mailSend, noTable } from "./salem-mail.js";
import { mailOn } from "./mail.js";
import { dailyRun, dailyStop } from "./salem-daily.js";
import { salemLookup } from "./salem-lookup.js";

const PROFILE_OFF = { error: "حفظ ملف الشركة غير مفعّل بعد / saving the company profile is not switched on yet", code: "profile_store_off" };
const MAIL_OFF_DB = { error: "مسودات الإيميل غير مفعّلة بعد / e-mail drafts are not switched on yet", code: "mail_store_off" };

export async function handleSalem(request, env) {
  env = env || {};
  const url = new URL(request.url), p = url.pathname.replace(/\/+$/, ""), M = request.method;
  try {
    if (p === "/api/salem/health") return json(200, { ok: true, db: !!env.DB, anam: !!String(env.ANAM_API_KEY || "").trim(), mail: mailOn(env) });
    /* the morning report (salem-daily.js): the run is public and idempotent; the stop link carries the member's own signature */
    if (p === "/api/salem/daily-run") { if (M !== "POST") return json(405, { error: "POST only", code: "method" }, { Allow: "POST" }); const r = await dailyRun(env, url.origin); return json(r.status, r.body); }
    if (p === "/api/salem/daily-stop") { if (M !== "GET" && M !== "POST") return json(405, { error: "GET / POST only", code: "method" }, { Allow: "GET, POST" }); return await dailyStop(env, url); } // POST = a mail app's one-click stop (RFC 8058)
    /* Salem's search with the full records: his Anam tool (its own secret) or a member with the plan (salem-lookup.js) */
    if (p === "/api/salem/lookup") return await salemLookup(request, env);
    const known = ["/api/salem/session", "/api/salem/profile", "/api/salem/mail/draft", "/api/salem/mail/approve", "/api/salem/mail/send"];
    if (!known.includes(p)) return json(404, { error: "غير موجود / not found", code: "not_found" });
    if (M !== "POST" && !(M === "GET" && p === "/api/salem/profile")) return json(405, { error: "POST only", code: "method" }, { Allow: p === "/api/salem/profile" ? "GET, POST" : "POST" });
    if (M === "POST") sameOrigin(request, url);
    if (p === "/api/salem/session") { const r = await salemSession(env, request); return json(r.status, r.json); }
    const g = await salemMember(request, env);
    if (!g.member) return json(g.status, g.json);
    const member = g.member;
    if (p === "/api/salem/profile") {
      try {
        if (M === "GET") return json(200, profileOut(await readProfileRow(env, member.id)));
        const b = await readJson(request, 16384);
        await readProfileRow(env, member.id); // the table exists before the counter moves
        if (!(await rateOk(env, "salem|prof|" + (await keyHash(env, member.id)), 30, 600))) return json(429, { error: "تغييرات كثيرة ورا بعض، حاول بعد دقائق / too many changes — try again in a few minutes", code: "rate_limited", retry_after: 600 });
        const r = await saveProfile(env, member.id, b);
        return json(r.status, r.body);
      } catch (e) { if (e instanceof StoreOff) return json(503, PROFILE_OFF); throw e; }
    }
    const b = await readJson(request, 32768);
    try {
      const r = p === "/api/salem/mail/draft" ? await mailDraft(env, member, b) : p === "/api/salem/mail/approve" ? await mailApprove(env, request, member, b) : await mailSend(env, member, b);
      return json(r.status, r.body);
    } catch (e) { if (!(e instanceof ApiError) && noTable(e)) return json(503, MAIL_OFF_DB); throw e; }
  } catch (e) { return errOut(e, "salem"); }
}
