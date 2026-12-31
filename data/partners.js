/* data/partners.js — the «شراكات صناعية» page (partners.html, partners.part.py; owner 2026-12-31, the board of Made in Egypt Gate).
   Server: functions/_lib/partners.js under /api/me/partners* (the owner's switch, schema/partners.sql). Three tabs: the board (live
   posts, anonymous: kind, sector, governorate — never the company), «➕ انشر إعلاناً» (the post waits for the team's review), «إعلاناتي
   وطلباتي» (my posts with the join requests they received — accept / decline — and the requests I sent, which I can withdraw).
   ?tender=<a tender / RFQ page of this site> fills a tender alliance; #new / #mine / #<kind> open a tab. Nothing shows until
   data/partners-state.js says the board is open. Every server string is escaped (h); Arabic first with the English twin (T).
   ES5, no dependencies besides data/mig-api.js and data/partners-state.js. */
(function () {
  "use strict";
  var W = window, D = document, A = W.MIGAPI, root = D.getElementById("ptApp");
  function T(ar, en) { return W.MIGLANG === "en" ? en : ar; }
  /* the page's own static texts (rendered in Arabic, translate="no"): their English twins */
  var TX = { home: "Home", crumb: "Industrial partnerships", h1: "Industrial partnerships",
    lead: "Find a partner among the platform's member factories: an alliance to bid for a tender, idle or needed production capacity, an export agent, or an expansion partner. The platform team reviews every post before it goes live, and introductions go through the platform.",
    k1: "🤝 Tender alliance", k1t: "A big tender with items you do not make? Find a factory that covers them and bid together.",
    k2: "🏭 Production capacity", k2t: "You have idle lines to manufacture for others, or you need a factory to produce for you.",
    k3: "🌍 Export agent", k3t: "Find an agent or distributor to open a market outside Oman.",
    k4: "📈 Expansion partner", k4t: "A new production line or the expansion of an existing factory with an industrial partner.",
    off: "This service is not available right now." };
  if (W.MIGLANG === "en") {
    var tx = D.querySelectorAll("[data-tx]");
    for (var ti = 0; ti < tx.length; ti++) { var tk = tx[ti].getAttribute("data-tx"); if (TX[tk]) tx[ti].textContent = TX[tk]; }
    D.title = "Industrial partnerships – Made in Oman Gate";
  }
  if (!root || !A || !W.MIGPT) return;
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(p) { return p ? T(p[0], p[1]) : ""; }
  var KIND = { tender_alliance: ["🤝 تحالف لدخول مناقصة", "🤝 Tender alliance"], capacity_offer: ["🏭 طاقة إنتاجية متاحة", "🏭 Capacity available"], capacity_need: ["🏭 مطلوب طاقة إنتاجية", "🏭 Capacity needed"],
    export_agent: ["🌍 وكيل أو موزّع للتصدير", "🌍 Export agent / distributor"], expansion: ["📈 شريك توسعة", "📈 Expansion partner"] };
  var KINDS = ["tender_alliance", "capacity_offer", "capacity_need", "export_agent", "expansion"];
  var ST = { pending: ["بانتظار مراجعة الفريق", "Waiting for the team's review", "w"], live: ["منشور", "Live", "ok"], rejected: ["لم يُنشر", "Not published", "k"], closed: ["مغلق", "Closed", ""], expired: ["انتهى موعده", "Expired", ""],
    sent: ["أُرسل", "Sent", "w"], accepted: ["قُبل — سيعرّفكما الفريق ببعض", "Accepted — the team will introduce you", "ok"], declined: ["اعتذر صاحب الإعلان", "Declined", ""], withdrawn: ["سُحب", "Withdrawn", ""] };
  var SECT = [], REG = [];
  function nameOf(list, key) { for (var i = 0; i < list.length; i++) if (list[i][0] === key) return T(list[i][1], list[i][2]); return key || ""; }
  function opts(list, sel, any) { var o = '<option value="">' + h(any) + "</option>"; for (var i = 0; i < list.length; i++) o += '<option value="' + h(list[i][0]) + '"' + (list[i][0] === sel ? " selected" : "") + ">" + h(T(list[i][1], list[i][2])) + "</option>"; return o; }
  function kindOpts(sel, any) { var o = any ? '<option value="">' + h(any) + "</option>" : ""; for (var i = 0; i < KINDS.length; i++) o += '<option value="' + KINDS[i] + '"' + (KINDS[i] === sel ? " selected" : "") + ">" + h(L(KIND[KINDS[i]])) + "</option>"; return o; }
  function day(s) { return String(s || "").slice(0, 10); }
  function chip(t, c) { return '<span class="ptchip' + (c ? " " + c : "") + '">' + h(t) + "</span>"; }
  function stat(k) { var s = ST[k] || [k, k, ""]; return chip(L(s), s[2]); }
  function msg(cls, t) { return '<p class="ptst ' + cls + '">' + t + "</p>"; }
  function qs(k) { var m = new RegExp("[?&]" + k + "=([^&#]*)").exec(W.location.search); try { return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : ""; } catch (e) { return ""; } }
  /* a tender reference of this site only (the server checks again): /opportunity#<id> or /project#<id> */
  function ref(s) { s = String(s || ""); return /^\/(opportunity|project)#[A-Za-z0-9_.%-]{1,160}$/.test(s) ? s : ""; }
  var S = { tab: "board", f: { kind: "", sector: "", region: "", q: "" }, state: null, tender: ref(qs("tender")) };
  var H0 = (W.location.hash || "").replace("#", "");
  if (H0 === "new" || H0 === "mine") S.tab = H0;
  else if (H0 === "tender_alliance" || H0 === "export_agent" || H0 === "expansion") S.f.kind = H0;
  else if (H0 === "capacity") S.f.kind = "capacity_offer";
  if (S.tender) S.tab = "new";

  function shell(inner) {
    var tabs = [["board", T("لوحة الشراكات", "The board")], ["new", T("➕ انشر إعلاناً", "➕ Post")], ["mine", T("إعلاناتي وطلباتي", "My posts & requests")]], b = "";
    for (var i = 0; i < tabs.length; i++) b += '<button type="button" role="tab" data-tab="' + tabs[i][0] + '" aria-selected="' + (S.tab === tabs[i][0]) + '">' + h(tabs[i][1]) + "</button>";
    var st = S.state, lim = "";
    if (st && st.paid) lim = '<p class="ptnote">' + h(st.allowance < 0 ? T("إعلاناتك هذا الشهر: بلا حد", "Your posts this month: unlimited") : st.allowance === 0 ? T("باقتك لا تشمل إعلانات الشراكة", "Your plan has no partnership posts")
      : T("إعلاناتك هذا الشهر: " + st.used + " من " + st.allowance, "Your posts this month: " + st.used + " of " + st.allowance)) + "</p>";
    root.innerHTML = '<section class="ptc"><div class="pttabs" role="tablist">' + b + "</div>" + lim + '<div id="ptIn">' + inner + "</div>"
      + '<p class="ptnote">' + h(T("قواعد اللوحة: لا أرقام هواتف ولا عناوين بريد ولا روابط في الإعلانات والرسائل، ولا وعود بأرباح أو عوائد. أسماء الشركات لا تظهر؛ عندما يقبل صاحب الإعلان طلباً يعرّف فريق المنصة الطرفين ببعض. المنصة ليست طرفاً في أي اتفاق بينكما.",
        "Board rules: no phone numbers, e-mails or links in posts and messages, and no promised profits or returns. Company names are not shown; once a poster accepts a request, the platform team introduces the two sides. The platform is not a party to any agreement between you.")) + "</p></section>";
  }
  function setIn(x) { var e = D.getElementById("ptIn"); if (e) e.innerHTML = x; }
  function errMsg(e) {
    var c = e && e.code;
    if (c === "unauthorized") return signin();
    if (c === "feature_off" || c === "partners_off") return msg("info", h(T("هذه الخدمة غير متاحة الآن.", "This service is not available right now.")));
    if (c === "plan") return msg("warn", h(T("الشراكات الصناعية متاحة في باقات العضوية (الأساسية فما فوق).", "Industrial partnerships come with the membership plans (Basic and above)."))) + '<p><a class="ptbtn" href="register.html" data-mig-buy>' + h(T("اطّلع على الباقات", "See the plans")) + "</a></p>";
    var m = String((e && e.error) || T("حدث خطأ، حاول مرة أخرى.", "Something went wrong, please try again.")), p = m.split(" / ");
    return msg("err", h(p.length > 1 ? T(p[0], p.slice(1).join(" / ")) : m));
  }
  function errText(e) { var m = String((e && e.error) || T("لم يتم التنفيذ", "Failed")), p = m.split(" / "); return p.length > 1 ? T(p[0], p.slice(1).join(" / ")) : m; }
  function signin() { return msg("info", h(T("سجّل الدخول بحساب شركتك لتطّلع على إعلانات الشراكة وتنشر إعلانك.", "Sign in with your company account to see partnership posts and publish yours."))) + '<p><button class="ptbtn" type="button" data-act="login">' + h(T("تسجيل الدخول", "Sign in")) + "</button></p>"; }

  /* ---------- the board ---------- */
  function card(p) {
    var act = p.own ? chip(T("إعلانك", "Your post"), "ok") : p.asked ? chip(T("أرسلت طلباً", "Request sent"), "ok") : '<button class="ptbtn" type="button" data-act="ask" data-id="' + h(p.id) + '">' + h(T("اطلب الانضمام", "Ask to join")) + "</button>";
    return '<article class="ptp"><div class="ptmeta">' + chip(L(KIND[p.kind]) || p.kind, "k") + (p.sector ? chip(nameOf(SECT, p.sector)) : "") + (p.region ? chip("📍 " + nameOf(REG, p.region)) : "") + "</div>"
      + '<h3 dir="auto">' + h(p.title) + '</h3><p dir="auto">' + h(p.body) + "</p>"
      + (p.needs || p.offers ? '<dl class="ptkv">' + (p.needs ? "<dt>" + h(T("يحتاج", "Needs")) + '</dt><dd dir="auto">' + h(p.needs) + "</dd>" : "") + (p.offers ? "<dt>" + h(T("يقدّم", "Brings")) + '</dt><dd dir="auto">' + h(p.offers) + "</dd>" : "") + "</dl>" : "")
      + '<div class="ptmeta">' + h(T("شركة عضو في المنصة", "A member company")) + " · " + h(T("نُشر ", "Posted ")) + h(day(p.created_at)) + (p.closing ? " · " + h(T("آخر موعد ", "Closes ")) + h(p.closing) : "")
      + (ref(p.tender_ref) ? ' · <a href="' + h(p.tender_ref) + '">' + h(T("صفحة المناقصة", "The tender page")) + "</a>" : "") + "</div>"
      + '<div class="pta" id="pa-' + h(p.id) + '">' + act + "</div></article>";
  }
  function board() {
    var f = S.f;
    var flt = '<form class="ptflt" data-act="filter"><input type="search" name="q" value="' + h(f.q) + '" placeholder="' + h(T("ابحث بكلمة: محولات، تغليف، أدوية…", "Search a word: transformers, packaging…")) + '" aria-label="' + h(T("بحث", "Search")) + '">'
      + '<select name="kind" aria-label="' + h(T("النوع", "Kind")) + '">' + kindOpts(f.kind, T("كل الأنواع", "All kinds")) + "</select>"
      + '<select name="sector" aria-label="' + h(T("القطاع", "Sector")) + '">' + opts(SECT, f.sector, T("كل القطاعات", "All sectors")) + "</select>"
      + '<select name="region" aria-label="' + h(T("المحافظة", "Governorate")) + '">' + opts(REG, f.region, T("كل المحافظات", "All governorates")) + "</select></form>";
    shell(flt + '<div id="ptList">' + msg("info", h(T("جارٍ التحميل…", "Loading…"))) + "</div>");
    var q = []; for (var k in f) if (f.hasOwnProperty(k) && f[k]) q.push(k + "=" + encodeURIComponent(f[k]));
    A.request("/me/partners/board" + (q.length ? "?" + q.join("&") : "")).then(function (j) {
      S.state = j.state || S.state;
      var el = D.getElementById("ptList"); if (!el || S.tab !== "board") return;
      if (j.locked) { el.innerHTML = msg("warn", h(T("إعلانات الشراكة المنشورة الآن: " + (j.count || 0) + ". اللوحة متاحة في باقات العضوية (الأساسية فما فوق).", "Partnership posts live now: " + (j.count || 0) + ". The board comes with the membership plans (Basic and above)."))) + '<p><a class="ptbtn" href="register.html" data-mig-buy>' + h(T("اطّلع على الباقات", "See the plans")) + "</a></p>"; return; }
      var it = j.items || [], out = "";
      for (var i = 0; i < it.length; i++) out += card(it[i]);
      el.innerHTML = it.length ? '<div class="ptl">' + out + "</div>" : msg("info", h(T("لا توجد إعلانات بهذه الشروط الآن. انشر إعلانك، وتطلب الشركات المناسبة الانضمام إليه.", "No posts match right now. Publish your own, and fitting companies can ask to join.")));
    }, function (e) { var el = D.getElementById("ptList"); if (el) el.innerHTML = errMsg(e); });
  }
  function ask(id) {
    var box = D.getElementById("pa-" + id); if (!box) return;
    box.innerHTML = '<form class="ptf ptw1" data-act="send" data-id="' + h(id) + '"><label class="full">' + h(T("رسالتك لصاحب الإعلان: ماذا تقدّم شركتك لهذه الشراكة؟", "Your message to the poster: what does your company bring to this partnership?"))
      + '<textarea name="message" maxlength="800" required dir="auto"></textarea></label><div class="pta full"><button class="ptbtn" type="submit">' + h(T("أرسل الطلب", "Send the request")) + '</button><button class="ptbtn l" type="button" data-act="board">' + h(T("إلغاء", "Cancel")) + "</button></div></form>";
  }

  /* ---------- a new post ---------- */
  function form() {
    var st = S.state;
    if (st && st.allowance === 0) { shell(errMsg({ code: "plan" })); return; }
    var t = S.tender, kind = t ? "tender_alliance" : (S.f.kind || "tender_alliance");
    shell('<form class="ptf" data-act="post">'
      + (t ? '<p class="full ptst info">' + h(T("الإعلان مرتبط بهذه المناقصة: ", "This post is linked to this tender: ")) + '<a href="' + h(t) + '" dir="ltr">' + h(t) + "</a></p>" : "")
      + "<label>" + h(T("نوع الشراكة", "Partnership kind")) + '<select name="kind" required>' + kindOpts(kind) + "</select></label>"
      + "<label>" + h(T("آخر موعد (اختياري — موعد إغلاق المناقصة)", "Deadline (optional — the tender's closing day)")) + '<input type="date" name="closing"></label>'
      + '<label class="full">' + h(T("العنوان", "Title")) + '<input name="title" maxlength="120" required dir="auto" placeholder="' + h(T("مثال: تحالف لمناقصة توريد كابلات ومحولات", "e.g. An alliance for a cables and transformers tender")) + '"></label>'
      + '<label class="full">' + h(T("التفاصيل", "Details")) + '<textarea name="body" maxlength="2000" required dir="auto" placeholder="' + h(T("اشرح الفرصة: المطلوب، والكميات، والشروط المهمة.", "Explain the opportunity: what is needed, quantities, key conditions.")) + '"></textarea></label>'
      + "<label>" + h(T("ما تحتاجه من الشريك", "What you need from the partner")) + '<textarea name="needs" maxlength="600" dir="auto"></textarea></label>'
      + "<label>" + h(T("ما تقدّمه أنت", "What you bring")) + '<textarea name="offers" maxlength="600" dir="auto"></textarea></label>'
      + "<label>" + h(T("القطاع", "Sector")) + '<select name="sector">' + opts(SECT, "", T("— اختر —", "— choose —")) + "</select></label>"
      + "<label>" + h(T("المحافظة", "Governorate")) + '<select name="region">' + opts(REG, "", T("— اختر —", "— choose —")) + "</select></label>"
      + '<div class="full" id="ptMsg"></div><div class="pta full"><button class="ptbtn" type="submit">' + h(T("أرسل الإعلان للمراجعة", "Send the post for review")) + "</button></div>"
      + '<p class="ptnote full">' + h(T("يراجع فريق المنصة الإعلان قبل نشره. اسم شركتك لا يظهر على اللوحة.", "The platform team reviews the post before it goes live. Your company's name is not shown on the board.")) + "</p></form>");
  }

  /* ---------- mine ---------- */
  function mine() {
    shell(msg("info", h(T("جارٍ التحميل…", "Loading…"))));
    A.request("/me/partners").then(function (j) {
      S.state = j.state || S.state; if (S.tab !== "mine") return;
      shell("");
      var out = "<h3>" + h(T("إعلاناتي", "My posts")) + "</h3>", ps = j.posts || [], sent = j.sent || [], i, k;
      if (!ps.length) out += msg("info", h(T("لم تنشر إعلانات بعد.", "You have not posted yet.")));
      else {
        out += '<div class="ptl">';
        for (i = 0; i < ps.length; i++) {
          var p = ps[i], rq = "", rs = p.requests || [];
          for (k = 0; k < rs.length; k++) {
            var r = rs[k];
            rq += '<div class="ptreq"><div class="ptmeta">' + stat(r.status) + " · " + h(day(r.created_at)) + (r.company ? ' · <b dir="auto">' + h(r.company) + "</b>" : "") + '</div><p dir="auto">' + h(r.message) + "</p>"
              + (r.status === "sent" ? '<div class="pta"><button class="ptbtn" type="button" data-act="acc" data-id="' + h(r.id) + '">' + h(T("✓ اقبل", "✓ Accept")) + '</button><button class="ptbtn l" type="button" data-act="dec" data-id="' + h(r.id) + '">' + h(T("اعتذر", "Decline")) + "</button></div>" : "") + "</div>";
          }
          out += '<article class="ptp"><div class="ptmeta">' + chip(L(KIND[p.kind]) || p.kind, "k") + stat(p.status) + '</div><h3 dir="auto">' + h(p.title) + "</h3>"
            + (p.review_note ? msg("err", h(T("سبب عدم النشر: ", "Reason: ")) + h(p.review_note)) : "")
            + '<div class="ptmeta">' + h(T("حتى ", "Until ")) + h(day(p.expires_at)) + "</div>"
            + (rq || '<p class="ptnote">' + h(T("لا توجد طلبات انضمام بعد.", "No join requests yet.")) + "</p>")
            + '<div class="pta">' + (p.status === "live" || p.status === "pending" ? '<button class="ptbtn l" type="button" data-act="close" data-id="' + h(p.id) + '">' + h(T("أغلق الإعلان", "Close the post")) + "</button>" : "")
            + '<button class="ptbtn l" type="button" data-act="del" data-id="' + h(p.id) + '">' + h(T("احذف", "Delete")) + "</button></div></article>";
        }
        out += "</div>";
      }
      out += "<h3>" + h(T("طلبات أرسلتها", "Requests I sent")) + "</h3>";
      if (!sent.length) out += msg("info", h(T("لم ترسل طلبات انضمام.", "You have not sent join requests.")));
      else {
        out += '<div class="ptl">';
        for (i = 0; i < sent.length; i++) {
          var s = sent[i];
          out += '<article class="ptp"><div class="ptmeta">' + chip(L(KIND[s.kind]) || s.kind || "—", "k") + stat(s.status) + '</div><h3 dir="auto">' + h(s.title || T("(أُغلق الإعلان)", "(the post was closed)")) + '</h3><p dir="auto">' + h(s.message) + "</p>"
            + (s.status === "sent" ? '<div class="pta"><button class="ptbtn l" type="button" data-act="wd" data-id="' + h(s.id) + '">' + h(T("اسحب الطلب", "Withdraw")) + "</button></div>" : "") + "</article>";
        }
        out += "</div>";
      }
      setIn(out);
    }, function (e) { setIn(errMsg(e)); });
  }

  function go(tab) { S.tab = tab; if (tab === "board") board(); else if (tab === "new") form(); else mine(); }
  function after(p, ok) { p.then(function () { if (ok) ok(); }, function (e) { W.alert(errText(e)); }); }
  function post(path, body) { return A.request(path, { method: "POST", body: body }); }
  root.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-tab],[data-act]") : null;
    if (!b || b.tagName === "FORM") return;
    var tab = b.getAttribute("data-tab"), act = b.getAttribute("data-act"), id = b.getAttribute("data-id");
    if (tab) { go(tab); return; }
    if (act === "login") { A.open({ why: T("سجّل الدخول لاستخدام «شراكات صناعية»", "Sign in to use «Industrial partnerships»") }).then(function () { go(S.tab); }, function () {}); return; }
    if (act === "board") { board(); return; }
    if (act === "ask") { ask(id); return; }
    if (act === "acc" && W.confirm(T("تقبل هذا الطلب؟ سيتواصل فريق المنصة معكما ليعرّفكما ببعض.", "Accept this request? The platform team will contact you both to introduce you."))) after(post("/me/partners/requests/" + id, { action: "accept" }), mine);
    if (act === "dec" && W.confirm(T("تعتذر عن هذا الطلب؟", "Decline this request?"))) after(post("/me/partners/requests/" + id, { action: "decline" }), mine);
    if (act === "wd" && W.confirm(T("تسحب طلبك؟", "Withdraw your request?"))) after(post("/me/partners/requests/" + id, { action: "withdraw" }), mine);
    if (act === "close" && W.confirm(T("تغلق الإعلان؟ سيختفي من اللوحة.", "Close the post? It leaves the board."))) after(post("/me/partners/" + id, { action: "close" }), mine);
    if (act === "del" && W.confirm(T("تحذف الإعلان من صفحتك؟", "Delete the post from your page?"))) after(A.request("/me/partners/" + id, { method: "DELETE" }), mine);
  });
  function readFilter(f) { S.f.q = f.q.value; S.f.kind = f.kind.value; S.f.sector = f.sector.value; S.f.region = f.region.value; }
  root.addEventListener("change", function (ev) {
    var f = ev.target && ev.target.form;
    if (f && f.getAttribute("data-act") === "filter" && ev.target.name !== "q") { readFilter(f); board(); }
  });
  root.addEventListener("submit", function (ev) {
    var f = ev.target, act = f.getAttribute("data-act"); ev.preventDefault();
    if (act === "filter") { readFilter(f); board(); return; }
    var btn = f.querySelector("button[type=submit]"); if (btn) btn.disabled = true;
    var done = function () { if (btn) btn.disabled = false; };
    if (act === "send") {
      var pid = f.getAttribute("data-id");
      post("/me/partners/" + pid + "/request", { message: f.message.value }).then(function () {
        var box = D.getElementById("pa-" + pid); if (box) box.innerHTML = msg("ok", h(T("أُرسل طلبك ✓ — تصلك رسالة عندما يرد صاحب الإعلان.", "Your request was sent ✓ — you will get an e-mail when the poster answers.")));
      }, function (e) { done(); W.alert(errText(e)); });
      return;
    }
    if (act === "post") {
      var body = { kind: f.kind.value, title: f.title.value, body: f.body.value, needs: f.needs.value, offers: f.offers.value, sector: f.sector.value, region: f.region.value, closing: f.closing.value, tender_ref: S.tender || "" };
      post("/me/partners", body).then(function (j) {
        S.state = j.state || S.state; S.tender = "";
        shell(msg("ok", h(T("أُرسل إعلانك للمراجعة ✓ — تصلك رسالة عندما ينشره الفريق.", "Your post was sent for review ✓ — you will get an e-mail when the team publishes it."))) + '<p><button class="ptbtn l" type="button" data-tab="mine">' + h(T("إعلاناتي وطلباتي", "My posts & requests")) + "</button></p>");
      }, function (e) { done(); var m = D.getElementById("ptMsg"); if (m) m.innerHTML = errMsg(e); });
    }
  });
  W.MIGPT.get(function (on, st) {
    if (!on) return; // data/partners-state.js shows the «not available» notice
    SECT = (st && st.sectors) || []; REG = (st && st.regions) || [];
    if (!A.token()) { shell(signin()); return; }
    go(S.tab);
  });
})();
