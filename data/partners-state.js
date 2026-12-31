/* data/partners-state.js — is «شراكات صناعية» open? (the owner's switch, functions/_lib/partners.js; OFF by default). Loaded ONLY by the
   pages that carry a part of the board: partners.html, the member's dashboard (its «🤝 شراكات صناعية» link) and the opportunity page (the
   «🤝 ابحث عن شريك لهذه المناقصة» box) — never by the other pages of the site. One GET /api/me/partners/state, cacheable 5 minutes by the
   browser, kept 5 minutes in sessionStorage too. Elements marked data-pt-on are rendered hidden and shown only when the board is open;
   data-pt-off ones only when it is closed; data-pt-en="<English>" gives such an element (translate="no") its English text.
   MIGPT.get(function (on, state) {…}) · MIGPT.reveal() after a page draws new marked elements.
   ES5, no dependencies. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.MIGPT) return;
  var KEY = "mig-pt-state", TTL = 300000, waiting = [], busy = false;
  var P = W.MIGPT = { on: null, data: null, get: get, reveal: reveal };
  function each(sel, fn) { var l = D.querySelectorAll(sel); for (var i = 0; i < l.length; i++) fn(l[i]); }
  function apply() {
    if (W.MIGLANG === "en") each("[data-pt-en]", function (e) { e.textContent = e.getAttribute("data-pt-en"); e.removeAttribute("data-pt-en"); });
    var on = P.on === true, off = P.on === false, R = D.documentElement;
    if (on) R.className = (" " + R.className + " ").indexOf(" mig-pt-on ") > -1 ? R.className : (R.className + " mig-pt-on").replace(/^\s+/, "");
    each("[data-pt-on]", function (e) { if (on) e.removeAttribute("hidden"); else e.setAttribute("hidden", ""); });
    each("[data-pt-off]", function (e) { if (off) e.removeAttribute("hidden"); else e.setAttribute("hidden", ""); });
  }
  function done(d) {
    P.data = d && typeof d === "object" ? d : { on: false };
    P.on = P.data.on === true;
    apply();
    while (waiting.length) { try { waiting.shift()(P.on, P.data); } catch (e) {} }
  }
  function get(cb) {
    if (cb) { if (P.on !== null) { cb(P.on, P.data); return; } waiting.push(cb); }
    if (busy || P.on !== null) return;
    busy = true;
    try { var c = JSON.parse(W.sessionStorage.getItem(KEY) || "null"); if (c && c.t && new Date().getTime() - c.t < TTL && c.d) { done(c.d); return; } } catch (e) {}
    if (!W.fetch) { done({ on: false }); return; }
    W.fetch("/api/me/partners/state", { credentials: "same-origin", headers: { Accept: "application/json" } }).then(function (r) {
      var ct = (r.headers.get("content-type") || "").toLowerCase();
      return r.ok && ct.indexOf("json") > -1 ? r.json() : { on: false };
    }).then(function (d) {
      try { W.sessionStorage.setItem(KEY, JSON.stringify({ t: new Date().getTime(), d: d })); } catch (e) {}
      done(d);
    }, function () { done({ on: false }); });
  }
  function reveal() { if (P.on !== null) apply(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { get(); }); else get();
})();
