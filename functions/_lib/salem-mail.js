/* Salem's e-mails for the member — drafted on the call screen, sent ONLY after the member's own approval of that exact text.
   Bassem's rules (Made in Egypt Gate, worker/src/advisor.js + the Egypt call script): the e-mail is written on the screen
   (bassem_draft_email), summarised in a sentence or two, and goes out only after an explicit «ابعته» / the member's own click. Here the
   SERVER enforces it:
     POST /api/salem/mail/draft   {to, subject, body}                    → {draft_id, hash, to, self}
          the draft as it is shown on the call screen; stored as the SHA-256 of the exact recipient + subject + body (no text kept)
     POST /api/salem/mail/approve {draft_id, hash, via, phrase?}         → {approval_id}
          the member's own «أرسل» click (via "click") or his own words after the draft was shown (via "phrase", checked here too:
          an approval word and no «لا / مو / انتظر …»); refused while the draft is younger than APPROVE_MIN_MS (it was not seen yet),
          older than 30 minutes, or its hash differs
     POST /api/salem/mail/send    {draft_id, approval_id?, to, subject, body} → {sent:true, id} | {sent:false, code}
          the hash of what is sent must equal the draft's; a send to anybody but the member himself needs an unused approval of the SAME
          member for the SAME draft and hash, created after the draft and ≤ 30 minutes old — it is consumed atomically (one approval = one
          send). to "me" (or his own address) = a copy to himself: no approval needed. 10 sends a day per member (Asia/Muscat day).
          Without RESEND_API_KEY: 503 mail_off (nothing consumed, nothing claimed). "sent" only when the provider answered with an id.
   All three need the member's sign-in with a partner / strategic plan in force (salem.js salemMember). Errors {error, code}.
   One recipient per e-mail; the platform's sender, Reply-To the member's own address, a footer saying on whose behalf it was sent.
   Text with [placeholders] is refused (400 placeholders). Never logs an address, a subject or a body. */
import { sendMail, mailOn, esc } from "./mail.js";
import { isEmail } from "./auth.js";
import { sha256, rid, ipHash, rateOk, keyHash, line } from "./db.js";

export const MAIL_LIM = Object.freeze({ perDay: 10, subject: 200, body: 8000, approveMs: 30 * 60 * 1000, draftsPerHour: 60, approveMinMs: 1500 });
const E = (status, code, ar, en, extra) => ({ status, body: { error: ar + " / " + en, code, ...(extra || {}) } });
const noTable = e => /no such table|no such column/i.test(String((e && e.message) || e || ""));
export const omDay = (ms = Date.now()) => new Date(ms + 4 * 3600e3).toISOString().slice(0, 10);
const nowIso = () => new Date().toISOString();

/* the exact text: one-line subject, body with \n line ends, no NUL; the recipient lower-case */
export function normMail(b, member) {
  const raw = String((b && b.to) || "").trim();
  const self = /^(me|انا|أنا|لي|إيميلي|ايميلي)$/i.test(raw) || (member && raw.toLowerCase() === String(member.email || "").toLowerCase());
  const to = self ? String((member && member.email) || "").toLowerCase() : line(raw, 254).toLowerCase();
  const subject = line(b && b.subject, MAIL_LIM.subject + 1);
  const body = String((b && b.body) == null ? "" : b.body).replace(/\u0000/g, "").replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "").trim();
  return { to, self, subject, body };
}
export const mailHash = m => sha256(m.to + "\n" + m.subject + "\n" + m.body);
function check(m) {
  if (!isEmail(m.to)) return E(400, "invalid_to", "عنوان المستلم غير صحيح", "the recipient's address is not valid");
  if (!m.subject) return E(400, "subject_required", "الموضوع مطلوب", "the subject is required");
  if (m.subject.length > MAIL_LIM.subject) return E(413, "subject_too_long", "الموضوع طويل جداً", "the subject is too long", { max: MAIL_LIM.subject });
  if (!m.body) return E(400, "body_required", "نص الرسالة مطلوب", "the message is required");
  if (m.body.length > MAIL_LIM.body) return E(413, "body_too_long", "نص الرسالة طويل جداً", "the message is too long", { max: MAIL_LIM.body });
  if (/\[[^\]\n]{1,40}\]/.test(m.subject + "\n" + m.body)) return E(400, "placeholders", "الرسالة فيها بيانات ناقصة بين [ ]", "the message still has [placeholders]");
  return null;
}

/* the member's own words that approve a send: an approval word, short, and nothing that says no / not yet */
const YES = /(?:^|[\s،,.!؟?])(?:أرسل|ارسل|أرسله|ارسله|أرسلها|ارسلها|أرسلوه|ارسلوه|طرّش|طرش|طرشه|طرّشه|ابعث|ابعثه|ابعثها|ابعت|ابعته|ابعتها|أبعثه|send|go ahead|ship it)/i;
const SHORT_YES = /^(?:(?:إيه|ايه|اي|إي|ايوه|أيوه|إيوه|نعم|أكيد|اكيد|تمام|اوكي|أوكي|ok|okay|yes|yep|sure|موافق|ماشي|زين|عز الطلب|توكل على الله|يلا|يالله)[\s،,.!]*){1,3}$/i;
const NO = /(?:^|[\s،,.!؟?])(?:لا|لأ|مو|مب|ما\s|لا ترسل|لا تطرش|انتظر|استنى|اصبر|بعدين|مش|غيّر|غير|عدّل|عدل|not|don'?t|no|wait|hold|stop|later|change|edit)(?=$|[\s،,.!؟?])/i;
export function approvesPhrase(p) {
  const s = String(p || "").replace(/\[[a-z_ -]{2,24}\]/gi, " ").replace(/\s+/g, " ").trim();
  if (!s || s.length > 160 || NO.test(" " + s + " ")) return false;
  return YES.test(" " + s) || SHORT_YES.test(s);
}

async function readDraft(env, id, memberId) {
  if (!/^[a-z0-9]{16}$/.test(String(id || ""))) return null;
  return env.DB.prepare("SELECT * FROM salem_drafts WHERE id = ? AND member_id = ?").bind(id, memberId).first();
}

export async function mailDraft(env, member, b) {
  const m = normMail(b, member), bad = check(m); if (bad) return bad;
  if (!(await rateOk(env, "salem|draft|" + (await keyHash(env, member.id)), MAIL_LIM.draftsPerHour, 3600))) return E(429, "rate_limited", "مسودات كثيرة ورا بعض، حاول بعد شوي", "too many drafts in a row — try again shortly");
  const id = rid(16), hash = await mailHash(m);
  await env.DB.prepare("INSERT INTO salem_drafts (id, member_id, hash, to_addr, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, member.id, hash, m.to, nowIso()).run();
  return { status: 200, body: { draft_id: id, hash, to: m.to, self: m.self } };
}

export async function mailApprove(env, request, member, b, nowMs = Date.now()) {
  const d = await readDraft(env, b && b.draft_id, member.id);
  if (!d) return E(404, "no_draft", "المسودة غير موجودة", "the draft was not found");
  if (String((b && b.hash) || "") !== d.hash) return E(409, "changed", "المسودة تغيّرت بعد ما ظهرت، اعرضها مرة ثانية", "the draft changed after it was shown — show it again");
  const age = nowMs - Date.parse(d.created_at);
  if (!(age >= MAIL_LIM.approveMinMs)) return E(409, "too_soon", "اقرأ المسودة على الشاشة أولاً", "read the draft on the screen first");
  if (age > MAIL_LIM.approveMs) return E(410, "draft_expired", "المسودة قديمة، اكتبها مرة ثانية", "the draft is too old — write it again");
  const via = b && b.via === "phrase" ? "phrase" : b && b.via === "click" ? "click" : "";
  if (!via) return E(400, "invalid_via", "طريقة الموافقة غير معروفة", "unknown approval");
  const phrase = via === "phrase" ? line(b.phrase, 160) : "";
  if (via === "phrase" && !approvesPhrase(phrase)) return E(400, "not_approval", "هذا الكلام ليس موافقة على الإرسال", "these words do not approve sending");
  const id = rid(16);
  await env.DB.prepare("INSERT INTO salem_approvals (id, member_id, draft_id, hash, via, phrase, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, member.id, d.id, d.hash, via, phrase.slice(0, 120), await ipHash(request, env), new Date(nowMs).toISOString()).run();
  return { status: 200, body: { approval_id: id, via } };
}

const footer = (member, en) => {
  const who = line(member.company, 160) || line(member.name, 120);
  return en ? "Sent through Made in Oman Gate on behalf of " + (who || "a member") + ". Reply to this e-mail to reach the sender directly."
    : "أُرسلت هذه الرسالة عبر منصة صنع في عمان نيابةً عن " + (who || "أحد الأعضاء") + ". للرد عليها استخدم «رد» ويصل ردك إلى المرسل مباشرة.";
};
export async function mailSend(env, member, b, nowMs = Date.now()) {
  const m = normMail(b, member), bad = check(m); if (bad) return bad;
  const d = await readDraft(env, b && b.draft_id, member.id);
  if (!d) return E(404, "no_draft", "ما في مسودة معروضة بهذا النص", "no draft was shown with this text");
  const hash = await mailHash(m);
  if (hash !== d.hash) return E(409, "changed", "النص اللي يُرسل غير اللي ظهر على الشاشة", "what would be sent is not what was shown");
  if (nowMs - Date.parse(d.created_at) > MAIL_LIM.approveMs) return E(410, "draft_expired", "المسودة قديمة، اكتبها مرة ثانية", "the draft is too old — write it again");
  let ap = null;
  if (!m.self) {
    const aid = String((b && b.approval_id) || "");
    ap = /^[a-z0-9]{16}$/.test(aid) ? await env.DB.prepare("SELECT * FROM salem_approvals WHERE id = ? AND member_id = ?").bind(aid, member.id).first() : null;
    if (!ap) return E(403, "approval_required", "ما يُرسل شي بدون موافقتك على هذا الإيميل نفسه", "nothing is sent without your approval of this very e-mail");
    if (ap.used_at) return E(409, "approval_used", "هذه الموافقة استُخدمت لإرسال سابق", "this approval was already used for a send");
    if (ap.draft_id !== d.id || ap.hash !== hash) return E(403, "approval_mismatch", "الموافقة لنص آخر غير هذا", "the approval is for another text");
    if (ap.created_at < d.created_at || nowMs - Date.parse(ap.created_at) > MAIL_LIM.approveMs) return E(403, "approval_expired", "الموافقة انتهت، وافق مرة ثانية", "the approval has expired — approve again");
  }
  if (!mailOn(env)) return E(503, "mail_off", "إرسال الإيميلات من المنصة لم يُفعّل بعد، وما انرسل شي", "sending e-mails from the platform is not switched on yet — nothing was sent");
  const day = omDay(nowMs);
  const used = await env.DB.prepare("SELECT COUNT(*) AS n FROM salem_sends WHERE member_id = ? AND day = ?").bind(member.id, day).first("n");
  if ((used || 0) >= MAIL_LIM.perDay) return E(429, "daily_limit", "وصلت لحد الإيميلات اليومي (10)", "you have reached today's e-mail limit (10)", { limit: MAIL_LIM.perDay });
  if (ap) {
    const r = await env.DB.prepare("UPDATE salem_approvals SET used_at = ? WHERE id = ? AND used_at = ''").bind(new Date(nowMs).toISOString(), ap.id).run();
    if (!Number((r && r.meta && r.meta.changes) || 0)) return E(409, "approval_used", "هذه الموافقة استُخدمت لإرسال سابق", "this approval was already used for a send");
  }
  const sid = rid(16), en = !/[\u0600-\u06ff]/.test(m.subject + m.body), foot = footer(member, en);
  const text = m.body + "\n\n—\n" + foot, html = '<div dir="' + (en ? "ltr" : "rtl") + '" style="font-family:Arial,Tahoma,sans-serif;font-size:15px;line-height:1.8;color:#222;text-align:' + (en ? "left" : "right") + '">'
    + esc(m.body).replace(/\n/g, "<br>") + '<div style="color:#777;font-size:12px;margin-top:24px;border-top:1px solid #ddd;padding-top:10px">' + esc(foot) + "</div></div>";
  const res = await sendMail(env, { id: "salem-" + (ap ? ap.id : sid), to: m.to, subject: m.subject, text, html, replyTo: isEmail(String(member.email || "")) && !m.self ? member.email : undefined });
  await env.DB.prepare("INSERT INTO salem_sends (id, member_id, approval_id, to_addr, hash, day, status, provider_id, error, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(sid, member.id, ap ? ap.id : "", m.to, hash, day, res.sent ? "sent" : "failed", res.sent ? res.id : "", res.sent ? "" : String(res.error || "").slice(0, 120), new Date(nowMs).toISOString()).run();
  if (!res.sent) {
    /* nothing went out: the member's approval stays usable for a retry of the same text */
    if (ap) { try { await env.DB.prepare("UPDATE salem_approvals SET used_at = '' WHERE id = ?").bind(ap.id).run(); } catch (e) { /* stays used: he approves again */ } }
    return E(502, "send_failed", "ما انرسل: مزوّد البريد رفض الرسالة أو ما ردّ", "not sent: the mail provider refused it or did not answer");
  }
  return { status: 200, body: { sent: true, id: res.id, to: m.to, self: m.self, left_today: Math.max(0, MAIL_LIM.perDay - (used || 0) - 1) } };
}
export { noTable };
