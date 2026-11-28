# -*- coding: utf-8 -*-
# Invoice payment page: pay.html#inv=<pay_token>. Two ways (owner 2026-11-28): ONLINE through N-Genius («💳 ادفع الآن», shown only while the
# gateway's keys are set: the API answers online: true) and by BANK TRANSFER (the platform's account + the receipt upload).
# The token lives only in the address hash (never in a page URL's query, never in a Referer); the page reads the invoice with
# GET /api/pay/invoice?t=<token> (functions/api/pay/[[path]].js) and shows:
#   open             → the invoice + «ادفع الآن» (online) + the bank details (data/bank.js, generated from tools/invoice/seller.json; copy
#                      buttons for the account name, the account number, the IBAN and the invoice number
#                      = the transfer reference) + the receipt upload (image ≤ ~900 KB after in-browser compression, or PDF ≤ 1.5 MB)
#                      → POST /api/pay/proof {t, file, type, name, note}
#   proof_submitted  → «استلمنا إيصال التحويل، وسيتم تفعيل حسابك بعد تأكيد وصول المبلغ» (another receipt can still be added)
#   rejected receipt → the owner's reason + the upload again;  paid · void · refunded → final messages;  unknown token → invalid link
# Every visible string is bilingual in the code (T(ar, en), window.MIGLANG); the containers carry translate="no". noindex: deploy/build.sh.
# pay-admin.html (the owner's review of a receipt, standalone, noindex) is written at the end of this file.
PAGES['pay'] = ('دفع الفاتورة – صنع في عمان', '', COMMON_CSS + '''
.payh { background: linear-gradient(120deg, #003D1D 0%, var(--green-deep) 55%, var(--green) 100%); color: #fff; }
.payh .wrap { padding-block: 26px 24px; display: flex; flex-direction: column; gap: 6px; }
.payh .crumb { font-size: .8rem; opacity: .85; } .payh .crumb a { color: #fff; }
.payh h1 { font-size: clamp(1.3rem, 3vw, 1.9rem); font-weight: 800; color: #fff; margin: 0; }
.payh p { opacity: .92; max-width: 60em; margin: 0; }
.payw { padding-block: 24px 70px; display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 20px; align-items: start; }
.payc { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.payc h2 { font-size: 1.15rem; font-weight: 800; margin: 0; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
.payinv { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px 16px; margin: 0; font-size: .95rem; }
.payinv dt { color: var(--muted); } .payinv dd { margin: 0; font-weight: 700; text-align: end; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.payinv dd.tot { font-size: 1.25rem; color: var(--green); font-weight: 800; }
.payst { border-radius: 14px; padding: 12px 14px; font-weight: 700; font-size: .95rem; line-height: 1.8; }
.payst.warn { background: #FFF4D6; color: #6B4E00; } .payst.err { background: #FDECEE; color: #9B1020; } .payst.ok { background: #E3F7EA; color: #0B6B35; } .payst.info { background: #E8F1FB; color: #0B3B66; }
.paybtn { font: inherit; font-weight: 800; font-size: 1.1rem; border: 0; border-radius: 14px; padding: 15px 26px; background: var(--green); color: #fff; cursor: pointer; display: inline-flex; gap: 8px; align-items: center; justify-content: center; text-decoration: none; min-height: 52px; }
.paybtn:hover { background: var(--green-deep); } .paybtn[disabled] { background: #9fb5ae; cursor: not-allowed; }
.paya { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.paytag { display: inline-block; border-radius: 99px; padding: 2px 10px; font-size: .78rem; font-weight: 800; background: #FFF4D6; color: #6B4E00; }
.paytag.open { background: var(--gold-soft); color: #9B1020; } .paytag.paid { background: #E3F7EA; color: #0B6B35; }
.paynote { margin: 0; font-size: .86rem; color: var(--muted); line-height: 1.8; }
.paysp { width: 20px; height: 20px; border-radius: 50%; border: 3px solid currentColor; border-inline-end-color: transparent; display: inline-block; vertical-align: middle; animation: paysp .9s linear infinite; }
@keyframes paysp { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .paysp { animation: none; } }
.pays { display: flex; flex-direction: column; gap: 12px; }
.pays .payc { padding: 16px; gap: 8px; } .pays h3 { font-size: .98rem; font-weight: 800; margin: 0; }
.pays ul { margin: 0; padding-inline-start: 18px; font-size: .86rem; color: var(--muted); display: flex; flex-direction: column; gap: 4px; line-height: 1.7; }
.paysk { height: 18px; border-radius: 8px; background: linear-gradient(90deg, var(--line), transparent, var(--line)); background-size: 200% 100%; animation: paysk 1.2s linear infinite; }
@keyframes paysk { to { background-position: -200% 0; } }
.bankc { border: 2px solid var(--green); border-radius: 16px; padding: 14px 16px; background: var(--green-soft); display: flex; flex-direction: column; gap: 10px; }
.bankc h3 { margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--green-deep); }
.bankr { display: grid; grid-template-columns: minmax(0, 9em) minmax(0, 1fr) auto; gap: 6px 10px; align-items: center; font-size: .92rem; }
.bankr dt { color: var(--muted); } .bankr dd { margin: 0; font-weight: 800; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; direction: ltr; text-align: start; }
.bankr dd.ar { direction: rtl; } .bankr .cp { font: inherit; font-size: .78rem; font-weight: 700; border: 1px solid var(--green); color: var(--green); background: #fff; border-radius: 99px; padding: 3px 10px; cursor: pointer; white-space: nowrap; min-height: 30px; }
.bankr .cp.ok { background: var(--green); color: #fff; } .bankr .nc { grid-column: 2 / -1; } .bankr dd.ref { color: #9B1020; font-size: 1.02rem; }
.paysteps { margin: 0; padding-inline-start: 20px; display: flex; flex-direction: column; gap: 6px; font-size: .92rem; line-height: 1.8; }
.upf { border: 1px dashed var(--line); border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.upf h3 { margin: 0; font-size: 1.05rem; font-weight: 800; }
.upf label { display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: .92rem; }
.upf input[type=file] { font: inherit; padding: 10px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); max-width: 100%; }
.upf textarea { font: inherit; min-height: 64px; padding: 10px; border: 1px solid var(--line); border-radius: 12px; resize: vertical; }
.upf .hint { font-weight: 600; color: var(--muted); font-size: .82rem; }
@media (max-width: 900px) { .payw { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 520px) { .bankr { grid-template-columns: minmax(0, 1fr) auto; } .bankr dt { grid-column: 1 / -1; margin-top: 4px; } .bankr .nc { grid-column: 1 / -1; } }
@media (max-width: 520px) { .payinv { grid-template-columns: 1fr auto; } .paybtn { width: 100%; } .paya .btn { flex: 1 1 auto; text-align: center; } }
''', '''
<section class="payh" translate="no"><div class="wrap"><nav class="crumb" id="payCr"><a href="home.html">الرئيسية</a> › دفع الفاتورة</nav><h1 id="payH">دفع الفاتورة</h1><p id="payP">ادفع الفاتورة إلكترونياً أو بالتحويل البنكي.</p></div></section>
<script src="data/bank.js"></script><main class="wrap payw" id="top" translate="no"><section class="payc" id="payBox" aria-live="polite"><div class="paysk"></div><div class="paysk" style="width:60%"></div></section><aside class="pays" id="paySide"></aside></main>
''', r'''
var W = window, EN = W.MIGLANG === "en", T = function (a, e) { return EN ? e : a; };
var TOKEN = "", DONE = false;
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"'`]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]; }); }
function money(minor, cur) { var v = (+minor || 0) / 100, s = v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); return EN ? (cur || "OMR") + " " + s : s + " " + (!cur || cur === "OMR" ? "ريال عماني" : cur); }
function day(s) { if (!s) return ""; try { return new Intl.DateTimeFormat(EN ? "en-GB" : "ar-OM-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Muscat" }).format(new Date(s)); } catch (e) { return String(s).slice(0, 10); } }
function readHash() {
  var h = (location.hash || "").slice(1), q = {};
  h.split("&").forEach(function (p) { var i = p.indexOf("="); if (i > 0) q[p.slice(0, i)] = p.slice(i + 1); else if (p) q[p] = "1"; });
  TOKEN = /^[A-Za-z0-9_\-]{32}$/.test(q.inv || "") ? q.inv : ""; DONE = q.done === "1";
}
function hero(h, p) { $("#payH").textContent = h; $("#payP").textContent = p || ""; }
function box(html) { $("#payBox").innerHTML = html; }
function msg(kind, icon, title, text) { return '<div class="payst ' + kind + '" role="status">' + (icon ? icon + " " : "") + "<b>" + esc(title) + "</b>" + (text ? '<br><span style="font-weight:600">' + esc(text) + "</span>" : "") + "</div>"; }
function link(href, cls, label) { return '<a class="btn ' + cls + '" href="' + href + '">' + label + "</a>"; }
function contact() { return link("contact.html", "btn-line", "💬 " + T("تواصل معنا", "Contact us")); }
function side(online) {
  $("#paySide").innerHTML = (online ? '<div class="payc"><h3>💳 ' + T("الدفع الإلكتروني الآمن", "Secure online payment") + '</h3><ol style="margin:0;padding-inline-start:1.2em;line-height:1.9"><li>'
    + T("اضغط «ادفع الآن»: تنتقل إلى صفحة الدفع الآمنة لبوابة N-Genius.", "Press «Pay now»: you go to the secure payment page of the N-Genius gateway.") + "</li><li>"
    + T("بعد نجاح الدفع يتفعّل حسابك تلقائياً، وتصلك الفاتورة على بريدك.", "Once the payment succeeds your account is activated automatically and the invoice reaches your e-mail.") + "</li></ol></div>" : "")
    + '<div class="payc"><h3>🏦 ' + T("الدفع بالتحويل البنكي", "Payment by bank transfer") + '</h3><ol style="margin:0;padding-inline-start:1.2em;line-height:1.9"><li>'
    + T("حوّل مبلغ الفاتورة بالضبط إلى حساب المنصة.", "Transfer the exact invoice amount to the platform's account.") + "</li><li>"
    + T("اكتب رقم الفاتورة في خانة المرجع أو البيان.", "Write the invoice number as the transfer reference.") + "</li><li>"
    + T("ارفع صورة إيصال التحويل أو ملف PDF هنا.", "Upload a photo or PDF of the transfer receipt here.") + "</li><li>"
    + T("يفعّل فريق المنصة حسابك بعد تأكيد وصول المبلغ، وتصلك الفاتورة على بريدك.", "The platform team activates your account once the money arrives, and the invoice reaches your e-mail.") + "</li></ol>"
    + '<p class="paynote">🔒 ' + T("لا تطلب المنصة بيانات بطاقتك ولا كلمات مرور البنك.", "The platform never asks for your card or bank passwords.") + "</p></div>"
    + '<div class="payc"><h3>💬 ' + T("تحتاج مساعدة؟", "Need help?") + '</h3><p class="paynote">' + T("فريق المنصة يرد عليك من صفحة التواصل أو على الهاتف +968 9740 0082.", "The platform team answers you from the contact page or on +968 9740 0082.") + "</p>" + contact() + "</div>";
  $("#payCr").innerHTML = '<a href="home.html">' + T("الرئيسية", "Home") + "</a> › " + T("دفع الفاتورة", "Invoice payment");
  document.title = T("دفع الفاتورة – صنع في عمان", "Invoice payment – Made in Oman Gate");
}
/* JSON from the API; a static host (no Functions) answers HTML → offline */
function req(path, o) {
  o = o || {};
  return new Promise(function (res, rej) {
    if (!W.fetch) { rej({ code: "offline" }); return; }
    var done = false, tm = setTimeout(function () { if (!done) { done = true; rej({ code: "offline" }); } }, o.timeout || 20000);
    fetch("/api" + path, { method: o.method || "GET", headers: o.body ? { Accept: "application/json", "Content-Type": "application/json" } : { Accept: "application/json" }, body: o.body ? JSON.stringify(o.body) : undefined, credentials: "same-origin", cache: "no-store" }).then(function (r) {
      var ct = (r.headers.get("content-type") || "").toLowerCase();
      if (ct.indexOf("json") < 0) throw { code: "offline", status: r.status };
      return r.json().then(function (j) { return { st: r.status, ok: r.ok, j: j || {} }; });
    }).then(function (x) {
      if (done) return; done = true; clearTimeout(tm);
      if (x.ok) res(x.j); else rej({ code: x.j.code || "http_" + x.st, status: x.st, error: String(x.j.error || "") });
    }).catch(function (e) { if (done) return; done = true; clearTimeout(tm); rej(e && e.code ? e : { code: "offline" }); });
  });
}
function bad() { hero(T("رابط الدفع غير صحيح", "Invalid payment link"), ""); box(msg("err", "⚠️", T("رابط الدفع هذا غير صحيح أو ناقص.", "This payment link is not valid or is incomplete."), T("افتح الرابط كما وصلك في بريد الفاتورة، أو تواصل معنا.", "Open the link as it reached you in the invoice e-mail, or contact us.")) + '<div class="paya">' + contact() + "</div>"); }
function offline() { box(msg("warn", "📡", T("تعذّر الوصول إلى خادم المنصة الآن", "We could not reach the platform's server right now"), T("حاول مرة أخرى بعد قليل.", "Please try again shortly.")) + '<div class="paya"><button class="btn btn-line" type="button" id="payRe">↻ ' + T("أعد المحاولة", "Try again") + "</button></div>"); $("#payRe").onclick = load; }
function card(i) {
  var vat = (+i.vat_bp || 0) / 100, st = String(i.status || "");
  var stl = st === "paid" ? T("مدفوعة ومفعّلة", "Paid and active") : st === "open" ? T("بانتظار الدفع", "Awaiting payment") : st === "proof_submitted" ? T("بانتظار تأكيد التحويل", "Awaiting transfer confirmation") : st === "void" ? T("ملغاة", "Cancelled") : st === "refunded" ? T("مستردة", "Refunded") : st;
  var name = EN ? i.plan_name_en || i.plan_name : i.plan_name || i.plan_name_en;
  return "<h2>🧾 " + T("فاتورة رقم", "Invoice") + ' <span class="num" dir="ltr">' + esc(i.no) + '</span> <span class="paytag ' + (st === "paid" ? "paid" : "open") + '">' + esc(stl) + "</span></h2>"
    + '<dl class="payinv">' + (i.company ? "<dt>" + T("الشركة", "Company") + '</dt><dd dir="auto">' + esc(i.company) + "</dd>" : "")
    + "<dt>" + T("الباقة", "Plan") + '</dt><dd dir="auto">' + esc(name) + "</dd><dt>" + T("المدة", "Period") + "</dt><dd>" + ((+i.period_days || 365) === 365 ? T("سنة واحدة", "One year") : esc(i.period_days) + T(" يوماً", " days")) + "</dd>"
    + "<dt>" + T("رسوم الاشتراك", "Subscription fee") + '</dt><dd class="num">' + esc(money(i.net_minor, i.currency)) + "</dd>"
    + (+i.vat_minor ? "<dt>" + T("ضريبة القيمة المضافة", "VAT") + " " + esc(vat + "%") + '</dt><dd class="num">' + esc(money(i.vat_minor, i.currency)) + "</dd>" : "")
    + "<dt><b>" + T("الإجمالي", "Total") + '</b></dt><dd class="num tot">' + esc(money(i.total_minor, i.currency)) + "</dd>"
    + (i.issued_at ? "<dt>" + T("تاريخ الإصدار", "Issued on") + "</dt><dd>" + esc(day(i.issued_at)) + "</dd>" : "")
    + (i.paid_at ? "<dt>" + T("تاريخ التفعيل", "Activated on") + "</dt><dd>" + esc(day(i.paid_at)) + "</dd>" : "") + "</dl>";
}
/* the platform's bank account (data/bank.js) with copy buttons; the reference = the invoice number. Only on this page (and the invoice). */
function bankCard(i) {
  var B = W.MIGBANK || {};
  if (!B.account_name || !B.iban) return '<div class="bankc"><h3>🧾 ' + T("تعليمات الدفع", "Payment instructions") + '</h3><p class="paynote">' + T("يرسل لكم فريق المنصة تعليمات الدفع لهذه الفاتورة على بريدكم. المرجع: رقم الفاتورة ", "The platform team e-mails you the payment instructions for this invoice. Reference: invoice number ") + '<b class="num" dir="ltr">' + esc(i.no) + "</b></p></div>";
  var row = function (k, label, v, cp, cls) { return v ? "<dt>" + label + '</dt><dd class="' + (cls || "") + '" id="bk-' + k + '">' + esc(v) + "</dd>" + (cp ? '<button type="button" class="cp" data-cp="' + esc(v) + '">' + T("نسخ", "Copy") + "</button>" : '<span class="nc"></span>') : ""; };
  return '<div class="bankc"><h3>🏦 ' + T("بيانات الحساب البنكي للتحويل", "Bank account for the transfer") + '</h3><dl class="bankr">'
    + row("an", T("اسم الحساب", "Account name"), B.account_name, true)
    + row("no", T("رقم الحساب", "Account number"), B.account_no, true)
    + row("bk", T("اسم البنك", "Bank name"), EN || !B.bank_ar ? B.bank : B.bank_ar + " – " + B.bank, false, EN ? "" : "ar")
    + row("ib", T("الآيبان", "IBAN"), B.iban, true)
    + row("sw", T("السويفت (SWIFT)", "SWIFT"), B.swift, true)
    + row("co", T("الدولة", "Country"), EN || !B.country_ar ? B.country : B.country_ar + " – " + B.country, false, EN ? "" : "ar")
    + row("am", T("المبلغ المطلوب", "Amount to transfer"), money(i.total_minor, i.currency), false)
    + row("rf", T("المرجع (اكتبه في التحويل)", "Reference (write it on the transfer)"), i.no, true, "ref")
    + "</dl></div>";
}
/* online payment (N-Genius): «ادفع الآن» → POST /api/pay/checkout → N-Genius's own payment page; shown only while the gateway is on */
function payOnline(i, j) {
  if (!j || !j.online) return "";
  var la = j.last_attempt || {};
  return '<div class="payc" style="padding:14px 16px;border:2px solid var(--green)"><h3 style="margin:0;font-size:1.05rem;font-weight:800">💳 ' + T("الدفع الإلكتروني", "Online payment") + "</h3>"
    + (DONE && la.status !== "failed" ? msg("warn", "⏳", T("لم يصلنا تأكيد الدفع بعد", "We have not received the payment confirmation yet"), T("إن كنت أتممت الدفع فحدّث الصفحة بعد لحظات، وإلا فاضغط «ادفع الآن».", "If you completed the payment, refresh this page in a moment; otherwise press «Pay now».")) : "")
    + (la.status === "failed" ? msg("err", "✕", T("لم تكتمل محاولة الدفع السابقة", "The previous payment attempt did not go through"), T("حاول مرة أخرى أو ادفع بالتحويل البنكي.", "Try again or pay by bank transfer.")) : "")
    + '<div class="paya"><button class="paybtn" id="payNow" type="button" data-mig-buy>💳 ' + T("ادفع الآن", "Pay now") + '</button></div><div id="payErr"></div>'
    + '<p class="paynote">🔒 ' + T("الدفع يتم على صفحة بوابة N-Genius الآمنة؛ المنصة لا ترى بيانات بطاقتك.", "Payment happens on N-Genius's secure page; the platform never sees your card details.") + "</p></div>";
}
function wireOnline() {
  var b = $("#payNow"); if (!b) return;
  var label = b.innerHTML;
  b.onclick = function () {
    b.disabled = true; b.innerHTML = '<span class="paysp" aria-hidden="true"></span> ' + T("جارٍ فتح صفحة الدفع…", "Opening the payment page…");
    req("/pay/checkout", { method: "POST", body: { t: TOKEN, lang: EN ? "en" : "ar" } }).then(function (r) {
      if (r && /^https:\/\/([a-z0-9-]+\.){1,4}ngenius-payments\.com\//.test(String(r.redirect_url || ""))) location.href = r.redirect_url; else throw { code: "provider_error" };
    }).then(null, function (e) {
      b.disabled = false; b.innerHTML = label;
      var t = e && e.code === "offline" ? T("تعذّر الوصول إلى خادم المنصة الآن؛ حاول مرة أخرى.", "We could not reach the platform's server; please try again.") : (e && e.error ? (String(e.error).split(" / ")[EN ? 1 : 0] || e.error) : T("لم تكتمل العملية، حاول مرة أخرى أو ادفع بالتحويل البنكي.", "That did not work; please try again or pay by bank transfer."));
      $("#payErr").innerHTML = msg("err", "⚠️", t, "");
    });
  };
}
function wireCopies() {
  var bs = document.querySelectorAll("#payBox .cp");
  Array.prototype.forEach.call(bs, function (b) {
    b.onclick = function () {
      var v = b.getAttribute("data-cp") || "", ok = function () { b.textContent = "✓"; b.className = "cp ok"; setTimeout(function () { b.textContent = T("نسخ", "Copy"); b.className = "cp"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, function () { W.prompt(T("انسخ:", "Copy:"), v); });
      else W.prompt(T("انسخ:", "Copy:"), v);
    };
  });
}
function uploadForm(again) {
  return '<form class="payup" id="payUp" novalidate style="display:flex;flex-direction:column;gap:12px;border:1px dashed var(--line);border-radius:16px;padding:14px 16px"><h3 style="margin:0;font-size:1.05rem;font-weight:800">📤 ' + (again ? T("رفع إيصال آخر", "Upload another receipt") : T("رفع إيصال التحويل", "Upload the transfer receipt")) + "</h3>"
    + '<label style="font-weight:700">' + T("صورة الإيصال أو ملف PDF", "The receipt photo or PDF") + '<br><input type="file" id="upF" accept="image/jpeg,image/png,image/webp,application/pdf" style="margin-top:6px;max-width:100%"></label>'
    + '<label style="font-weight:700">' + T("ملاحظة (اختياري)", "Note (optional)") + '<br><textarea id="upN" rows="2" maxlength="1000" style="width:100%;box-sizing:border-box;margin-top:6px;border:1px solid var(--line);border-radius:10px;padding:8px;font:inherit"></textarea></label>'
    + '<div class="paya"><button class="paybtn" type="submit" id="upGo">📤 ' + T("إرسال الإيصال", "Send the receipt") + "</button></div>"
    + '<div id="upEr" role="alert"></div></form>';
}
/* an image is redrawn smaller (JPEG) until it is under ~900 KB; a PDF goes as it is (≤ 1.5 MB) */
function readFile(f) {
  return new Promise(function (res, rej) {
    var isPdf = f.type === "application/pdf", isImg = /^image\/(jpeg|png|webp)$/.test(f.type);
    if (!isPdf && !isImg) { rej(T("ارفع صورة (JPG أو PNG أو WEBP) أو ملف PDF.", "Upload an image (JPG, PNG or WEBP) or a PDF.")); return; }
    if (isPdf && f.size > 1.5 * 1024 * 1024) { rej(T("ملف PDF أكبر من 1.5 ميجابايت؛ ارفع صورة للإيصال بدلاً منه.", "The PDF is larger than 1.5 MB; upload a photo of the receipt instead.")); return; }
    var fr = new FileReader();
    fr.onerror = function () { rej(T("تعذّرت قراءة الملف.", "The file could not be read.")); };
    fr.onload = function () {
      var url = String(fr.result || "");
      if (isPdf || f.size <= 900 * 1024) { res({ type: f.type, data: url.slice(url.indexOf(",") + 1) }); return; }
      var im = new Image();
      im.onerror = function () { rej(T("تعذّرت قراءة الصورة.", "The image could not be read.")); };
      im.onload = function () {
        var w = im.width, h = im.height, k = Math.min(1, 1800 / Math.max(w, h)), q = 0.82, cv = document.createElement("canvas"), out = "";
        for (var n = 0; n < 6; n++) {
          cv.width = Math.round(w * k); cv.height = Math.round(h * k);
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          out = cv.toDataURL("image/jpeg", q);
          if (out.length * 0.75 <= 900 * 1024) break;
          k *= 0.8; q = Math.max(0.6, q - 0.06);
        }
        res({ type: "image/jpeg", data: out.slice(out.indexOf(",") + 1) });
      };
      im.src = url;
    };
    fr.readAsDataURL(f);
  });
}
function wireUpload() {
  var fm = $("#payUp"); if (!fm) return;
  fm.onsubmit = function (ev) {
    ev.preventDefault();
    var f = $("#upF").files && $("#upF").files[0], er = $("#upEr"), b = $("#upGo"), label = b.innerHTML;
    er.innerHTML = "";
    if (!f) { er.innerHTML = msg("err", "⚠️", T("اختر صورة الإيصال أو ملف PDF أولاً.", "Choose the receipt photo or PDF first."), ""); return; }
    b.disabled = true; b.innerHTML = '<span class="paysp" aria-hidden="true"></span> ' + T("جارٍ الإرسال…", "Sending…");
    readFile(f).then(function (x) {
      return req("/pay/proof", { method: "POST", timeout: 60000, body: { t: TOKEN, file: x.data, type: x.type, name: f.name, note: $("#upN").value } });
    }).then(function () { load(); }, function (e) {
      b.disabled = false; b.innerHTML = label;
      var t = typeof e === "string" ? e : e && e.code === "offline" ? T("تعذّر الوصول إلى خادم المنصة الآن؛ حاول مرة أخرى.", "We could not reach the platform's server; please try again.") : (e && e.error ? (String(e.error).split(" / ")[EN ? 1 : 0] || e.error) : T("لم يُرسل الإيصال، حاول مرة أخرى.", "The receipt was not sent, please try again."));
      er.innerHTML = msg("err", "⚠️", t, "");
    });
  };
}
function show(j) {
  var i = j && j.invoice; if (!i || !i.no) { bad(); return; }
  var st = String(i.status || ""), rv = j.review || {};
  side(!!j.online && (st === "open" || st === "proof_submitted"));
  hero(T("دفع الفاتورة", "Invoice payment") + " " + i.no, i.company || "");
  if (st === "paid") { hero(T("تم تفعيل حسابك", "Your account is active"), i.company || ""); box(card(i) + paidMsg(i, j)); return; }
  if (st === "void") { box(card(i) + msg("warn", "⛔", T("هذه الفاتورة ملغاة", "This invoice was cancelled"), T("تواصل معنا إن كنت تحتاج فاتورة جديدة.", "Contact us if you need a new invoice.")) + '<div class="paya">' + contact() + "</div>"); return; }
  if (st === "refunded") { box(card(i) + msg("warn", "↩", T("تم رد مبلغ هذه الفاتورة", "This invoice was refunded"), "") + '<div class="paya">' + contact() + "</div>"); return; }
  if (st === "proof_submitted") {
    box(card(i) + msg("ok", "✓", T("استلمنا إيصال التحويل", "We received your transfer receipt"), T("سيتم تفعيل حسابك بعد تأكيد وصول المبلغ، ويصلك بريد بذلك.", "Your account will be activated once the amount is confirmed, and you will get an e-mail.")) + bankCard(i) + uploadForm(true));
    wireCopies(); wireUpload(); return;
  }
  if (st !== "open") { bad(); return; }
  box(card(i)
    + (rv.state === "rejected" ? msg("err", "✕", T("لم يتأكد التحويل السابق", "The previous transfer was not confirmed"), (rv.reason ? rv.reason + " — " : "") + T("ارفع إيصالاً صحيحاً أو تواصل معنا.", "Upload a correct receipt or contact us.")) : "")
    + payOnline(i, j) + bankCard(i) + uploadForm(false));
  wireCopies(); wireUpload(); wireOnline();
}
function paidMsg(i, j) {
  var a = j && j.activation, bank = i.method === "bank_transfer";
  if (i.sandbox) return msg("warn", "🧪", T("دفع تجريبي", "Test payment"), T("هذه عملية دفع تجريبية لا تنقل أي مبلغ، ولا تفعّل الحساب ولا تصدر فاتورة.", "This is a test payment: it moves no money, activates nothing and issues no invoice.")) + '<div class="paya">' + contact() + "</div>";
  var t = a && a.status === "done" ? T("باقتك مفعّلة حتى ", "Your plan is active until ") + day(a.plan_until) + T(". ادخل إلى حسابك ببريد الشركة الذي سجّلت به.", ". Sign in with the company e-mail you registered with.")
    : (bank ? T("تم تأكيد التحويل. يكتمل تفعيل باقتك خلال لحظات؛ حدّث الصفحة بعد قليل.", "The transfer is confirmed. Your plan activation completes in a moment; refresh this page shortly.")
      : T("تم تأكيد الدفع. يكتمل تفعيل باقتك خلال لحظات؛ حدّث الصفحة بعد قليل.", "The payment is confirmed. Your plan activation completes in a moment; refresh this page shortly."));
  return msg("ok", "✓", bank ? T("تم تأكيد التحويل، شكراً لك", "Transfer confirmed, thank you") : T("تم تأكيد الدفع، شكراً لك", "Payment confirmed, thank you"), t)
    + '<div class="paya">' + link("dashboard.html", "btn-green", "🔑 " + T("الدخول إلى حسابك", "Sign in to your account"))
    + link("/api/pay/invoice-pdf?t=" + encodeURIComponent(TOKEN) + "&dl=1", "btn-line", "🧾 " + T("تحميل الفاتورة (PDF)", "Download the invoice (PDF)")) + contact() + "</div>";
}
function load() {
  readHash();
  if (!TOKEN) { bad(); return; }
  box('<div class="paysk"></div><div class="paysk" style="width:60%"></div>');
  req("/pay/invoice?t=" + encodeURIComponent(TOKEN)).then(show, function (e) { if (e && e.status === 404) bad(); else offline(); });
}
W.addEventListener("hashchange", load);
side(false); load();
''')

# pay-admin.html#i=<invoice id>&k=<review key>: the owner's review of a bank-transfer receipt (the link is only in the team's e-mail;
# the key is HMAC(AUTH_SECRET, "activate|" + invoice id), checked by the server). A GET never activates anything: the owner presses
# «تأكيد وصول المبلغ وتفعيل الحساب» (POST /api/pay/activate) or «رفض» with a reason (POST /api/pay/reject). noindex (/pay* in _headers).
PAGES['pay-admin'] = ('مراجعة التحويل البنكي – صنع في عمان', '', COMMON_CSS + '''
.pa { padding-block: 24px 70px; display: flex; flex-direction: column; gap: 16px; max-width: 900px; }
.pa .payc { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px; }
.pa h1 { font-size: 1.4rem; font-weight: 800; margin: 0; } .pa h2 { font-size: 1.1rem; font-weight: 800; margin: 0; }
.pa dl { display: grid; grid-template-columns: minmax(0, 12em) minmax(0, 1fr); gap: 6px 14px; margin: 0; font-size: .95rem; }
.pa dt { color: var(--muted); } .pa dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }
.pa .rcpt { border: 1px solid var(--line); border-radius: 14px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.pa .rcpt img { max-width: 100%; border-radius: 10px; border: 1px solid var(--line); background: #fff; }
.pa .acts { display: flex; gap: 10px; flex-wrap: wrap; }
.pa .go { font: inherit; font-weight: 800; font-size: 1.05rem; border: 0; border-radius: 14px; padding: 14px 22px; background: var(--green); color: #fff; cursor: pointer; }
.pa .no { font: inherit; font-weight: 800; border: 2px solid #B91C1C; color: #B91C1C; background: #fff; border-radius: 14px; padding: 12px 18px; cursor: pointer; }
.pa .go[disabled], .pa .no[disabled] { opacity: .55; cursor: not-allowed; }
.pa .st { border-radius: 14px; padding: 12px 14px; font-weight: 700; } .pa .st.ok { background: #E3F7EA; color: #0B6B35; } .pa .st.err { background: #FDECEE; color: #9B1020; } .pa .st.warn { background: #FFF4D6; color: #6B4E00; }
.pa textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--line); border-radius: 10px; padding: 8px; font: inherit; }
@media (max-width: 560px) { .pa dl { grid-template-columns: minmax(0, 1fr); } .pa dt { margin-top: 4px; } }
''', '''
<main class="wrap pa" id="top" translate="no"><h1 id="paH">مراجعة التحويل البنكي</h1><section class="payc" id="paBox" aria-live="polite">…</section></main>
''', r'''
var W = window, EN = W.MIGLANG === "en", T = function (a, e) { return EN ? e : a; }, I = "", K = "";
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"'`]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]; }); }
function money(m) { return ((+m || 0) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " OMR"; }
function day(s) { return s ? String(s).replace("T", " ").slice(0, 16) : ""; }
function st(kind, t) { return '<div class="st ' + kind + '">' + esc(t) + "</div>"; }
function api(path, body) {
  return fetch("/api/pay/" + path, { method: body ? "POST" : "GET", headers: body ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }, function () { throw { error: "HTTP " + r.status }; }); });
}
function pick(e) { var s = String((e && e.error) || T("حدث خطأ.", "Something went wrong.")); return s.split(" / ")[EN ? 1 : 0] || s; }
function rows(o) { var h = "<dl>"; o.forEach(function (r) { if (r[1]) h += "<dt>" + esc(r[0]) + '</dt><dd dir="auto">' + esc(r[1]) + "</dd>"; }); return h + "</dl>"; }
function render(j) {
  var i = j.invoice || {}, c = j.customer || {}, a = j.activation || {}, ps = j.proofs || [], h = "";
  h += "<h2>🧾 " + T("الفاتورة", "Invoice") + " " + esc(i.no) + "</h2>" + rows([
    [T("الحالة", "Status"), i.status === "paid" ? T("مدفوعة ومفعّلة", "Paid and active") : i.review === "proof_submitted" ? T("إيصال بانتظار المراجعة", "Receipt awaiting review") : i.review === "rejected" ? T("إيصال مرفوض", "Receipt rejected") : i.status],
    [T("الباقة", "Plan"), (i.plan_name || "") + " / " + (i.plan_name_en || "")], [T("الإجمالي", "Total"), money(i.total_minor)], [T("تاريخ الإصدار", "Issued"), day(i.issued_at)], [T("تاريخ الدفع", "Paid"), day(i.paid_at)]]);
  h += "<h2>🏢 " + T("العميل", "Customer") + "</h2>" + rows([
    [T("الشركة", "Company"), c.company], [T("البريد", "E-mail"), c.email], [T("الاسم", "Name"), c.name], [T("الهاتف", "Phone"), c.phone], [T("المحافظة", "Governorate"), c.governorate],
    [T("رقم الرخصة", "Licence no."), c.licence_no], ["TRN", c.trn], [T("العنوان", "Address"), c.address], [T("مسؤول التسجيل", "Registration officer"), [c.officer_name, c.officer_mobile, c.officer_email].filter(Boolean).join(" · ")], [T("رقم الطلب", "Request ref"), c.ref]]);
  h += "<h2>📎 " + T("إيصالات التحويل", "Transfer receipts") + " (" + ps.length + ")</h2>";
  if (!ps.length) h += st("warn", T("لم يُرفع أي إيصال بعد.", "No receipt uploaded yet."));
  ps.forEach(function (p) {
    var src = "/api/pay/proof-file?i=" + encodeURIComponent(I) + "&k=" + encodeURIComponent(K) + "&n=" + p.n;
    h += '<div class="rcpt"><b>#' + p.n + " · " + esc(day(p.at)) + " · " + esc(p.status === "pending" ? T("بانتظار المراجعة", "Pending") : p.status === "accepted" ? T("مقبول", "Accepted") : p.status === "rejected" ? T("مرفوض", "Rejected") : p.status) + "</b>"
      + (p.note ? '<span dir="auto">' + T("ملاحظة العميل: ", "Customer note: ") + esc(p.note) + "</span>" : "") + (p.reason ? "<span>" + T("سبب الرفض: ", "Rejection reason: ") + esc(p.reason) + "</span>" : "")
      + (/^image\//.test(p.mime) ? '<a href="' + src + '" target="_blank" rel="noopener"><img src="' + src + '" alt="receipt ' + p.n + '" loading="lazy"></a>' : '<a class="btn btn-line" href="' + src + '" target="_blank" rel="noopener">📄 ' + T("افتح ملف PDF", "Open the PDF") + "</a>") + "</div>";
  });
  if (i.status === "paid") h += st("ok", T("الحساب مفعّل", "The account is active") + (a.plan_until ? T(" حتى ", " until ") + day(a.plan_until) : "") + ".")
    + '<div class="acts"><a class="btn btn-line" href="/api/pay/invoice-pdf?i=' + encodeURIComponent(I) + "&k=" + encodeURIComponent(K) + '" target="_blank" rel="noopener">🧾 ' + T("الفاتورة (PDF)", "The invoice (PDF)") + "</a></div>";
  else if (i.status === "open") h += '<div class="st warn">' + T("تأكد من وصول ", "Check that ") + esc(money(i.total_minor)) + T(" إلى حساب Federation Digital Platform (بنك عُمان الوطني) بالمرجع ", " reached the Federation Digital Platform account (Oman National Bank) with the reference ") + esc(i.no) + T(" قبل التفعيل.", " before activating.") + "</div>"
    + '<div class="acts"><button class="go" type="button" id="paGo">✅ ' + T("تأكيد وصول المبلغ وتفعيل الحساب", "Confirm the money arrived and activate the account") + "</button></div>"
    + '<label style="font-weight:700">' + T("أو ارفض مع ذكر السبب (يصل للعميل):", "Or reject with a reason (sent to the customer):") + '<textarea id="paWhy" rows="2" maxlength="500"></textarea></label><div class="acts"><button class="no" type="button" id="paNo">❌ ' + T("رفض الإيصال", "Reject the receipt") + "</button></div>";
  h += '<div id="paMsg" role="status"></div>';
  document.getElementById("paBox").innerHTML = h;
  var go = document.getElementById("paGo"), no = document.getElementById("paNo"), out = document.getElementById("paMsg");
  if (go) go.onclick = function () {
    if (!W.confirm(T("هل وصل المبلغ فعلاً إلى الحساب؟ سيتم تفعيل حساب العميل لمدة سنة.", "Did the money really arrive? The customer's account will be activated for a year."))) return;
    go.disabled = true; if (no) no.disabled = true;
    api("activate", { i: I, k: K }).then(function (r) { out.innerHTML = st("ok", T("تم تفعيل الحساب", "The account is activated") + (r.activation && r.activation.plan_until ? T(" حتى ", " until ") + day(r.activation.plan_until) : "") + (r.mailed ? T("، ووصل العميل بريد بذلك.", ", and the customer was e-mailed.") : ".")); setTimeout(load, 1500); },
      function (e) { go.disabled = false; if (no) no.disabled = false; out.innerHTML = st("err", pick(e)); });
  };
  if (no) no.onclick = function () {
    var why = document.getElementById("paWhy").value.trim();
    if (why.length < 3) { out.innerHTML = st("err", T("اكتب سبب الرفض أولاً.", "Write the reason first.")); return; }
    no.disabled = true; if (go) go.disabled = true;
    api("reject", { i: I, k: K, reason: why }).then(function (r) { out.innerHTML = st("ok", T("تم رفض الإيصال", "The receipt was rejected") + (r.mailed ? T("، ووصل العميل بريد بالسبب.", ", and the customer was e-mailed the reason.") : ".")); setTimeout(load, 1500); },
      function (e) { no.disabled = false; if (go) go.disabled = false; out.innerHTML = st("err", pick(e)); });
  };
}
function load() {
  var q = {}; (location.hash || "").slice(1).split("&").forEach(function (p) { var x = p.indexOf("="); if (x > 0) q[p.slice(0, x)] = decodeURIComponent(p.slice(x + 1)); });
  I = q.i || ""; K = q.k || "";
  document.title = T("مراجعة التحويل البنكي – صنع في عمان", "Bank transfer review – Made in Oman Gate");
  document.getElementById("paH").textContent = T("مراجعة التحويل البنكي", "Bank transfer review");
  if (!I || !K) { document.getElementById("paBox").innerHTML = st("err", T("رابط المراجعة ناقص. افتحه من البريد كما وصلك.", "The review link is incomplete. Open it from the e-mail as it reached you.")); return; }
  api("review?i=" + encodeURIComponent(I) + "&k=" + encodeURIComponent(K)).then(render, function (e) { document.getElementById("paBox").innerHTML = st("err", pick(e)); });
}
W.addEventListener("hashchange", load);
load();
''')
