/* «أدوات @@ADVISOR_AR@@» — the client tools of @@ADVISOR_EN@@'s live call (data/reem-call.js with persona "salem", opened on advisor.html). Each one
   ANSWERS @@ADVISOR_EN@@ (Anam CLIENT tools with awaitResult) with what really happened, never more:
     salem_save_profile {products, specs, capacity, target_markets, certifications, export_experience, notes}
        → POST /api/salem/profile {source:"salem", …} (functions/_lib/salem-profile.js): «اتسجّل في ملف شركتك: …» ONLY after the
          platform answered that it saved; «ما تسجّل: <why>» / «مو متأكد إنه تسجّل» otherwise. Only what the member said; lists are added to.
     salem_draft_email {to, subject, body}
        → the e-mail ON THE CALL SCREEN («✉️ مسودة إيميل»: to / subject / body, «📤 أرسل», «📋 نسخ», ✕) and registered with
          POST /api/salem/mail/draft (its SHA-256 only). @@ADVISOR_EN@@ is told to summarise it and ask «تبي أرسله؟».
     salem_send_email {to?}
        → only with the member's own approval of THAT draft: his «📤 أرسل» click, or his own words after the draft appeared (an approval
          word and no «لا / انتظر …», the same check as the server) → POST /api/salem/mail/approve → POST /api/salem/mail/send. The
          server refuses any send to a third party without that approval (functions/_lib/salem-mail.js). to "me" = a copy to the
          member's own registered e-mail (no approval needed). "sent" only when the platform says so; mail_off is said honestly.
   Nothing here is stored in the browser. Every visible string is Arabic + English (T). ES5. */
(function () {
  if (window.SALEM_TOOLS) return;
  var W = window, D0 = document;
  var EN = function () { return W.MIGLANG === "en"; };
  var T = function (ar, en) { return EN() ? en : ar; };
  var FIELDS = ["products", "specs", "capacity", "target_markets", "certifications", "export_experience", "notes"];
  var LAB = { products: ["المنتجات", "products"], specs: ["المواصفات", "specifications"], capacity: ["الطاقة الإنتاجية", "production capacity"], target_markets: ["الأسواق المستهدفة", "target markets"], certifications: ["الشهادات", "certifications"], export_experience: ["خبرة التصدير", "export experience"], notes: ["الملاحظات", "notes"] };
  var EMRE = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,62}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,62}[A-Za-z0-9])?)+$/;
  var SELF = /^(me|انا|أنا|لي|إيميلي|ايميلي)$/i;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function str(v, n) { var s = Object.prototype.toString.call(v) === "[object Array]" ? v.join("، ") : String(v == null ? "" : v); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function labs(ks) { var o = []; for (var i = 0; i < ks.length; i++) if (LAB[ks[i]]) o.push(T(LAB[ks[i]][0], LAB[ks[i]][1])); return o.join(T("، ", ", ")); }
  function api(path, body) {
    var A = W.MIGAPI;
    if (!A || !A.request) return Promise.reject({ code: "offline" });
    return A.request(path, { method: "POST", body: body || {}, timeout: 12000 });
  }
  function toast(msg) {
    var t = D0.querySelector(".jnl .jnl-toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 3200);
  }
  function scene(title, items, text, ok) {
    var H = W.MIGHOLO; if (!H || !H.show) return;
    try { H.show({ who: "salem", kind: "results", title: title, steps: [T("أجمع اللي قلته لي عن شركتك", "Collecting what you told me about your company"), { text: text, state: ok ? "done" : "fail" }], items: items, count: items.length || null, done: true }); } catch (e) {}
  }
  function signWhy(e) {
    var c = String((e && e.code) || "");
    if (c === "unauthorized" || (e && e.status === 401)) return T("لازم يسجّل الدخول أول", "he has to sign in first");
    if (c === "plan" || c === "plan_expired") return T("الخدمة لأعضاء باقتي الشريك الأساسي والاستراتيجي السارية", "this is for members with a Core or Strategic Partner plan in force");
    if (c === "offline" || c === "timeout") return T("خادم المنصة ما ردّ الحين", "the platform's server did not answer right now");
    return "";
  }

  /* ---------- salem_save_profile ---------- */
  function profileWhy(e) {
    var c = String((e && e.code) || ""), b = (e && e.body) || {}, f = b.field && LAB[b.field] ? T(LAB[b.field][0], LAB[b.field][1]) : "";
    if (c === "profile_store_off") return T("حفظ ملف الشركة ما تفعّل على المنصة بعد", "saving the company profile is not switched on yet");
    if (c === "rate_limited") return T("تغييرات كثيرة ورا بعض، نحاول بعد دقائق", "too many changes in a row, try again in a few minutes");
    if (c === "busy") return T("الملف تغيّر في نفس اللحظة، نحاول مرة ثانية", "the profile changed at the same moment, try again");
    if (c === "empty") return T("ما في بيانات أسجّلها", "there was nothing to save");
    if (c === "invalid_field") return T("«" + f + "» مو بالشكل الصحيح", "“" + f + "” is not in the right form");
    return signWhy(e) || String((e && e.error) || c || T("ما في رد من المنصة", "no answer from the platform"));
  }
  function saveProfile(a) {
    a = a || {};
    var body = { source: "salem" }, n = 0;
    for (var i = 0; i < FIELDS.length; i++) { var k = FIELDS[i], v = a[k]; if (v == null || v === "" || (Object.prototype.toString.call(v) === "[object Array]" && !v.length)) continue; body[k] = v; n++; }
    if (!n) return Promise.resolve(T("ما تسجّل: الطلب ما فيه بيانات — اسأله عن منتجاته وطاقته وأسواقه.", "Not saved: the call carried no details — ask him about his products, capacity and markets."));
    var title = T("@@ADVISOR_AR@@ يسجّل بيانات شركتك", "@@ADVISOR_EN@@ is saving your company profile");
    return new Promise(function (resolve) {
      var said = false, say = function (s) { if (!said) { said = true; resolve(s); } };
      var dl = setTimeout(function () { say(T("مو متأكد إنه تسجّل: المنصة ما ردّت بعد — بيظهر على الشاشة أول ما ترد.", "Not confirmed: the platform has not answered yet — the screen shows it as soon as it does.")); }, 11000);
      api("/salem/profile", body).then(function (j) {
        clearTimeout(dl);
        var p = (j && j.profile) || {}, saved = (j && j.saved) || [], clipped = (j && j.clipped) || [], items = [];
        for (var x = 0; x < FIELDS.length; x++) { var f = FIELDS[x]; if (p[f] == null || !(f in body)) continue; items.push({ title: T(LAB[f][0], LAB[f][1]), sub: str(p[f], 120) }); }
        var cut = clipped.length ? T(" (اختصرت " + labs(clipped) + " لأنها أطول من المسموح)", " (" + labs(clipped) + " shortened: longer than allowed)") : "";
        scene(T("@@ADVISOR_AR@@ سجّل بيانات شركتك", "@@ADVISOR_EN@@ saved your company profile"), items, (saved.length ? T("تسجّل على المنصة ✓", "Saved on the platform ✓") : T("هذي البيانات مسجّلة من قبل ✓", "Already saved ✓")) + cut, true);
        toast("✓ " + T("ملف الشركة: ", "Company profile: ") + (saved.length ? labs(saved) : T("مسجّل من قبل", "already saved")));
        say(saved.length ? T("اتسجّل في ملف شركتك: ", "Saved to the company profile: ") + labs(saved) + cut + "." : T("مسجّل من قبل: هذي البيانات موجودة في ملف شركته.", "Already saved: these details are in his company profile already."));
      }, function (e) {
        clearTimeout(dl);
        var w = profileWhy(e);
        scene(title, [], T("ما تسجّل: ", "Not saved: ") + w, false); toast("✕ " + T("ما تسجّل: ", "Not saved: ") + w);
        say(e && (e.code === "offline" || e.code === "timeout") ? T("مو متأكد إنه تسجّل: المنصة ما ردّت.", "Not confirmed: the platform did not answer.") : T("ما تسجّل: ", "Not saved: ") + w + ".");
      });
    });
  }

  /* ---------- the e-mail draft on the call screen ---------- */
  var M = null; /* {to, subject, body, id, hash, at, heard, heardAt, approval, busy, sent, el} */
  var css = ".sut-mail{position:absolute;z-index:5;inset-inline:10px;bottom:10px;max-height:calc(100% - 20px);display:flex;flex-direction:column;gap:8px;box-sizing:border-box;padding:12px 14px;border-radius:16px;background:#fff;color:#0F172A;border:2px solid #0A5C31;box-shadow:0 18px 44px -14px rgba(0,0,0,.55);font-family:Cairo,Tajawal,Tahoma,sans-serif;font-size:.9rem}"
    + ".sut-mail .hd{display:flex;align-items:center;gap:8px}.sut-mail .hd b{flex:1;min-width:0;font-size:.95rem}.sut-mail .hd button{border:0;background:#F1F5F9;border-radius:50%;width:32px;height:32px;cursor:pointer;font:inherit}"
    + ".sut-mail dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin:0}.sut-mail dt{color:#64748B;font-weight:700}.sut-mail dd{margin:0;font-weight:700;overflow-wrap:anywhere}"
    + ".sut-mail .bd{flex:1;min-height:60px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.75;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px}"
    + ".sut-mail .st{font-weight:700;font-size:.84rem;color:#0A5C31}.sut-mail .st.er{color:#B91C1C}.sut-mail .st:empty{display:none}"
    + ".sut-mail .ac{display:flex;gap:8px;flex-wrap:wrap}.sut-mail .ac button{min-height:42px;border-radius:12px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;font:inherit;font-weight:800;padding:0 14px;cursor:pointer}"
    + ".sut-mail .ac .go{background:#0A5C31;border-color:#0A5C31;color:#fff}.sut-mail .ac button:disabled{opacity:.55;cursor:default}.sut-mail button:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}";
  var stEl = D0.createElement("style"); stEl.textContent = css; (D0.head || D0.documentElement).appendChild(stEl);
  function ltr(s) { return !/[\u0600-\u06ff]/.test(String(s || "")); }
  function card() {
    var host = D0.querySelector(".jnl .jnl-scr"); if (!host || !M) return null;
    if (M.el && M.el.parentNode === host) return M.el;
    var el = D0.createElement("div"); el.className = "sut-mail"; el.setAttribute("role", "region"); el.setAttribute("translate", "no");
    host.appendChild(el); M.el = el; return el;
  }
  function paint(status, bad) {
    var el = card(); if (!el) return;
    el.dir = EN() ? "ltr" : "rtl"; el.setAttribute("aria-label", T("مسودة إيميل", "E-mail draft"));
    var b = ltr(M.subject + M.body) ? "ltr" : "rtl";
    el.innerHTML = '<div class="hd"><b>✉️ ' + esc(T("مسودة إيميل من @@ADVISOR_AR@@", "E-mail draft by @@ADVISOR_EN@@")) + '</b><button type="button" class="x" aria-label="' + esc(T("إغلاق", "Close")) + '">✕</button></div>'
      + "<dl><dt>" + esc(T("إلى", "To")) + '</dt><dd dir="ltr">' + (M.to ? esc(M.to) : "<i>" + esc(T("المستلم غير محدد", "no recipient yet")) + "</i>") + "</dd><dt>" + esc(T("الموضوع", "Subject")) + '</dt><dd dir="' + b + '">' + esc(M.subject) + "</dd></dl>"
      + '<div class="bd" dir="' + b + '">' + esc(M.body) + "</div>"
      + '<div class="st' + (bad ? " er" : "") + '" role="status" aria-live="polite">' + esc(status || "") + "</div>"
      + '<div class="ac"><button type="button" class="go"' + (M.sent || M.busy || !M.id ? " disabled" : "") + ">📤 " + esc(M.sent ? T("انرسل", "Sent") : T("أرسل", "Send")) + '</button><button type="button" class="cp">📋 ' + esc(T("نسخ", "Copy")) + "</button></div>";
    el.querySelector(".x").onclick = function () { if (M && M.el && M.el.parentNode) M.el.parentNode.removeChild(M.el); if (M) M.el = null; };
    el.querySelector(".cp").onclick = function () {
      var t = (M.to ? T("إلى: ", "To: ") + M.to + "\n" : "") + T("الموضوع: ", "Subject: ") + M.subject + "\n\n" + M.body;
      try { W.navigator.clipboard.writeText(t).then(function () { toast("📋 " + T("تم النسخ", "Copied")); }, function () {}); } catch (e) {}
    };
    el.querySelector(".go").onclick = clickSend;
  }
  function draft(a) {
    a = a || {};
    var to = String(a.to || "").trim(), subject = String(a.subject || "").replace(/\s+/g, " ").trim(), body = String(a.body || "").replace(/\r\n?/g, "\n").trim();
    if (!subject || !body) return Promise.resolve(T("ما انكتب: الموضوع أو نص الإيميل ناقص — اكتبه كامل بـ salem_draft_email.", "Not written: the subject or the message is missing — write it in full with salem_draft_email."));
    M = { to: SELF.test(to) ? "" : to, self: SELF.test(to), subject: subject, body: body, id: "", hash: "", at: 0, heard: "", heardAt: 0, approval: "", busy: false, sent: false, el: M && M.el };
    if (!M.self && !EMRE.test(M.to)) {
      M.to = ""; paint(T("المستلم غير محدد: قل ل@@ADVISOR_AR@@ لمين يرسله.", "No recipient yet: tell @@ADVISOR_EN@@ who it goes to."), true);
      return Promise.resolve(T("انكتب على الشاشة بدون مستلم: اسأله مرة وحدة «أرسله لمين؟» — لا تخمّن عنواناً — ولما يقوله اكتب المسودة مرة ثانية بـ salem_draft_email وحطه في to.", "Written on the screen with no recipient: ask him once «Who shall I send it to?» — never guess an address — and when he says it, write the draft again with salem_draft_email with it in to."));
    }
    paint(T("أسجّل المسودة…", "Saving the draft…"));
    return api("/salem/mail/draft", { to: M.self ? "me" : M.to, subject: subject, body: body }).then(function (j) {
      M.id = j.draft_id; M.hash = j.hash; M.to = j.to; M.at = Date.now();
      paint(M.self ? T("نسخة لإيميلك المسجّل. اضغط «أرسل» أو قل ل@@ADVISOR_AR@@ يرسلها.", "A copy to your registered e-mail. Press “Send” or tell @@ADVISOR_EN@@ to send it.") : T("ما يُرسل إلا بموافقتك: اضغط «أرسل» أو قل ل@@ADVISOR_AR@@ «أرسله».", "Nothing is sent without your OK: press “Send” or tell @@ADVISOR_EN@@ “send it”."));
      try { if (M.el && M.el.scrollIntoView) M.el.scrollIntoView({ block: "nearest" }); } catch (e) {}
      return T("انكتب على الشاشة: إيميل إلى " + M.to + " بعنوان «" + subject + "». قل له في جملة أو جملتين شنو يقول الإيميل، واسأله «تبي أرسله؟». ما يُرسل إلا إذا وافق هو بكلامه أو ضغط «أرسل»، وبعدها استدعِ salem_send_email.",
        "Written on the screen: an e-mail to " + M.to + " titled “" + subject + "”. Tell him in one or two sentences what it says and ask «Shall I send it?». It goes out only once he agrees in his own words or presses «Send»; then call salem_send_email.");
    }, function (e) {
      var c = String((e && e.code) || ""), w = c === "placeholders" ? T("فيه بيانات ناقصة بين [ ] — كمّلها", "it still has [placeholders] — fill them in") : c === "invalid_to" ? T("عنوان المستلم غير صحيح", "the recipient's address is not valid")
        : c === "mail_store_off" ? T("مسودات الإيميل ما تفعّلت على المنصة بعد", "e-mail drafts are not switched on yet") : signWhy(e) || String((e && e.error) || c);
      M.id = ""; paint(T("ما تسجّلت المسودة: ", "The draft was not saved: ") + w, true);
      return T("المسودة على الشاشة بس ما تسجّلت، فما تقدر ترسلها: ", "The draft is on the screen but was not saved, so it cannot be sent: ") + w + ".";
    });
  }
  /* the member's own words, as the call hears them (data/reem-call.js re-dispatches the session's messages on its element) */
  var YES = /(?:^|[\s،,.!؟?])(?:أرسل|ارسل|أرسله|ارسله|أرسلها|ارسلها|أرسلوه|ارسلوه|طرّش|طرش|طرشه|طرّشه|ابعث|ابعثه|ابعثها|ابعت|ابعته|ابعتها|أبعثه|send|go ahead|ship it)/i;
  var SHORT_YES = /^(?:(?:إيه|ايه|اي|إي|ايوه|أيوه|إيوه|نعم|أكيد|اكيد|تمام|اوكي|أوكي|ok|okay|yes|yep|sure|موافق|ماشي|زين|عز الطلب|توكل على الله|يلا|يالله)[\s،,.!]*){1,3}$/i;
  var NO = /(?:^|[\s،,.!؟?])(?:لا|لأ|مو|مب|ما\s|لا ترسل|لا تطرش|انتظر|استنى|اصبر|بعدين|مش|غيّر|غير|عدّل|عدل|not|don'?t|no|wait|hold|stop|later|change|edit)(?=$|[\s،,.!؟?])/i;
  function approves(p) {
    var s = String(p || "").replace(/\[[a-z_ -]{2,24}\]/gi, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    if (!s || s.length > 160 || NO.test(" " + s + " ")) return false;
    return YES.test(" " + s) || SHORT_YES.test(s);
  }
  function heard(text) { if (!M || !M.id || M.sent || Date.now() < M.at + 1200) return; M.heard = String(text || "").slice(0, 160); M.heardAt = Date.now(); }
  D0.addEventListener("anam-agent:message-received", function (e) { var d = (e && e.detail) || {}; if (d.role === "user") heard(d.content); }, true);
  D0.addEventListener("anam-agent:message-sent", function (e) { var d = (e && e.detail) || {}; heard(d.content); }, true);

  function sendWhy(e) {
    var c = String((e && e.code) || "");
    if (c === "mail_off") return T("إرسال الإيميلات من المنصة ما تفعّل بعد، وما انرسل شي. المسودة باقية على الشاشة ويقدر ينسخها (📋 نسخ) ويرسلها من بريده", "sending e-mails from the platform is not switched on yet, and nothing was sent. The draft stays on the screen; he can copy it (📋 Copy) and send it from his own mail");
    if (c === "daily_limit") return T("وصل لحد الإيميلات اليومي (10)", "he reached today's e-mail limit (10)");
    if (c === "approval_required" || c === "approval_mismatch" || c === "approval_expired") return T("ينتظر موافقته على هذا الإيميل نفسه", "it is waiting for his approval of this very e-mail");
    if (c === "approval_used") return T("هذا الإيميل انرسل قبل بنفس الموافقة", "this e-mail already went out with that approval");
    if (c === "changed") return T("النص تغيّر بعد ما ظهر — اكتب المسودة مرة ثانية", "the text changed after it was shown — write the draft again");
    if (c === "draft_expired" || c === "no_draft") return T("المسودة قديمة — اكتبها مرة ثانية", "the draft is too old — write it again");
    if (c === "send_failed") return T("مزوّد البريد رفض الرسالة أو ما ردّ", "the mail provider refused it or did not answer");
    if (c === "too_soon") return T("خلّه يقرأ المسودة على الشاشة أول", "let him read the draft on the screen first");
    if (c === "not_approval") return T("كلامه ما كان موافقة على الإرسال", "his words did not approve sending");
    return signWhy(e) || String((e && e.error) || c || T("ما في رد من المنصة", "no answer from the platform"));
  }
  function doSend() {
    M.busy = true; paint(T("أرسل…", "Sending…"));
    return api("/salem/mail/send", { draft_id: M.id, approval_id: M.approval || undefined, to: M.self ? "me" : M.to, subject: M.subject, body: M.body }).then(function (j) {
      M.busy = false; M.sent = true; M.approval = "";
      paint("✓ " + T("انرسل من المنصة إلى ", "Sent from the platform to ") + j.to);
      try { W.dispatchEvent(new CustomEvent("mig:agent-action", { detail: { tool: "salem_send_email", ok: true } })); } catch (x) {}
      return { ok: true, to: j.to };
    }, function (e) {
      M.busy = false; var w = sendWhy(e); paint("✕ " + T("ما انرسل: ", "Not sent: ") + w, true);
      return { ok: false, why: w, code: String((e && e.code) || "") };
    });
  }
  /* the member's own «📤 أرسل»: his click IS the approval of this exact draft */
  function clickSend() {
    if (!M || !M.id || M.busy || M.sent) return;
    M.busy = true; paint(T("أسجّل موافقتك…", "Recording your OK…"));
    var go = M.self ? Promise.resolve(null) : api("/salem/mail/approve", { draft_id: M.id, hash: M.hash, via: "click" }).then(function (j) { M.approval = j.approval_id; });
    go.then(doSend, function (e) { M.busy = false; var w = sendWhy(e); paint("✕ " + T("ما انرسل: ", "Not sent: ") + w, true); return { ok: false, why: w }; }).then(function (r) {
      var C = W.REEM_CALL; if (!C || !C.context || !r) return;
      C.context(r.ok ? "NOTE: the member pressed «Send» himself: the e-mail «" + M.subject + "» was sent from the platform to " + r.to + " (confirmed). Do not send it again; tell him briefly it went out."
        : "NOTE: the member pressed «Send» himself but the e-mail was NOT sent: " + r.why + ". Tell him so honestly; never say it was sent.");
    });
  }
  function send(a) {
    a = a || {};
    if (!M || (!M.id && !M.to && !M.self && !M.subject)) return Promise.resolve(T("ما في إيميل على الشاشة: اكتبه أول بـ salem_draft_email، وبعدها أرسله.", "There is no e-mail on the screen: write it first with salem_draft_email, then send it."));
    if (M.sent) return Promise.resolve(T("هذا الإيميل انرسل قبل. لا ترسله مرة ثانية.", "This e-mail was already sent. Do not send it again."));
    var want = String(a.to || "").trim();
    /* «أرسله لي» / to = me: a copy to his own registered e-mail — a new draft of the same text to him, no approval needed */
    if (SELF.test(want) && !M.self) {
      var keep = M; M = null;
      return draft({ to: "me", subject: keep.subject, body: keep.body }).then(function () { return M && M.id ? doSend().then(function (r) { return r.ok ? T("انرسلت نسخة ✓ إلى إيميله المسجّل " + r.to + ".", "A copy was sent ✓ to his registered e-mail " + r.to + ".") : T("ما انرسلت النسخة: ", "The copy was not sent: ") + r.why + "."; }) : T("ما انرسلت النسخة: المسودة ما تسجّلت.", "The copy was not sent: the draft was not saved."); });
    }
    if (!M.self && !M.to) return Promise.resolve(T("ما انرسل: ما في مستلم. اسأله مرة وحدة «أرسله لمين؟» وبعدين اكتب المسودة من جديد بـ salem_draft_email مع العنوان.", "Not sent: there is no recipient. Ask him once «Who shall I send it to?» and write the draft again with salem_draft_email with the address."));
    if (want && !SELF.test(want) && EMRE.test(want) && want.toLowerCase() !== String(M.to).toLowerCase()) return Promise.resolve(T("ما انرسل: الإيميل اللي ظهر له رايح إلى " + M.to + ". إذا يبيه لعنوان ثاني اكتب المسودة من جديد للعنوان الجديد واعرضها عليه.", "Not sent: the e-mail he saw goes to " + M.to + ". If he wants another address, write the draft again for it and show it to him."));
    if (!M.id) return Promise.resolve(T("ما انرسل: المسودة ما تسجّلت على المنصة — اكتبها مرة ثانية بـ salem_draft_email.", "Not sent: the draft was not saved on the platform — write it again with salem_draft_email."));
    if (M.busy) return Promise.resolve(T("الإرسال جاري الحين — انتظر النتيجة.", "Sending is in progress — wait for the result."));
    var go;
    if (M.self || M.approval) go = Promise.resolve(null);
    else if (M.heard && M.heardAt > M.at && approves(M.heard)) go = api("/salem/mail/approve", { draft_id: M.id, hash: M.hash, via: "phrase", phrase: M.heard }).then(function (j) { M.approval = j.approval_id; });
    else {
      paint(T("ينتظر موافقتك: اضغط «أرسل» أو قل ل@@ADVISOR_AR@@ «أرسله».", "Waiting for your OK: press “Send” or tell @@ADVISOR_EN@@ “send it”."));
      return Promise.resolve(T("ما انرسل: ينتظر موافقته. هو ما قال موافقة من بعد ما ظهر الإيميل. قل له باختصار شنو يقول الإيميل واسأله «تبي أرسله؟»، ولما يقول «أرسله» استدعِ salem_send_email مرة ثانية.",
        "Not sent: waiting for his OK — he has not approved since the e-mail appeared. Tell him briefly what it says and ask «Shall I send it?»; when he says send it, call salem_send_email again."));
    }
    return go.then(doSend, function (e) { var w = sendWhy(e); paint("✕ " + T("ما انرسل: ", "Not sent: ") + w, true); return { ok: false, why: w }; }).then(function (r) {
      return r.ok ? T("انرسل ✓ من المنصة إلى " + r.to + ". قل له إنه انرسل، والرد يوصله على إيميله مباشرة.", "Sent ✓ from the platform to " + r.to + ". Tell him it went out; the reply reaches his own e-mail directly.")
        : T("ما انرسل: ", "Not sent: ") + r.why + T(". قل له هذا بصراحة، ولا تقل إنه انرسل.", ". Tell him so honestly; never say it was sent.");
    });
  }

  W.SALEM_TOOLS = {
    run: function (name, a) {
      if (name === "salem_save_profile") return saveProfile(a);
      if (name === "salem_draft_email") return draft(a);
      if (name === "salem_send_email") return send(a);
      return Promise.resolve(T("أداة غير معروفة.", "Unknown tool."));
    },
    /* tests and the console: the draft on the screen (no text) */
    state: function () { return M ? { id: M.id, to: M.to, self: !!M.self, sent: M.sent, approved: !!M.approval, heard: !!M.heard } : null; },
    approves: approves
  };
})();
