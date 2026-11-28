/* Shared export map renderer (Natural Earth outlines from data/world.js). Usage: MIGMap.start(canvas, marketIndex) */
(function () {
  var HUB = { muscat: [58.41, 23.59, "مسقط"], sohar: [56.61, 24.49, "ميناء صحار"], salalah: [54.00, 16.95, "ميناء صلالة"], duqm: [57.70, 19.64, "ميناء الدقم"], mct: [58.27, 23.60, "مطار مسقط الدولي"] };
  var DEST = [
    { o: ["muscat"], d: [[56.73, 24.34, "صحار"], [54.10, 17.02, "صلالة"], [57.53, 22.93, "نزوى"], [59.53, 22.57, "صور"], [57.63, 19.62, "الدقم"]], box: [51.6, 16.4, 60.2, 26.6], hl: ["512"] },
    { o: ["mct"], d: [[46.72, 24.69, "الرياض"], [47.98, 29.37, "الكويت"], [54.37, 24.47, "أبوظبي"], [51.53, 25.29, "الدوحة"], [50.58, 26.23, "المنامة"]], box: [40, 16, 62, 32], hl: ["682", "784", "414", "634", "048"] },
    { o: ["salalah"], d: [[31.24, 30.04, "القاهرة"], [39.67, -4.04, "مومباسا"], [43.15, 11.59, "جيبوتي"], [45.32, 2.04, "مقديشو"], [39.27, -6.80, "دار السلام"]], box: [14, -12, 62, 36], hl: ["818", "404", "262", "706", "834"] },
    { o: ["sohar"], d: [[72.88, 19.08, "مومباي"], [106.70, 10.78, "هو تشي منه"], [121.47, 31.23, "شنغهاي"], [79.86, 6.93, "كولومبو"], [67.01, 24.86, "كراتشي"]], box: [44, -2, 124, 40], hl: ["356", "704", "156", "144", "586"] },
    { o: ["duqm"], d: [[4.48, 51.92, "روتردام"], [9.19, 45.46, "ميلانو"], [9.99, 53.55, "هامبورغ"], [2.17, 41.39, "برشلونة"], [23.73, 37.98, "أثينا"]], box: [-12, 14, 62, 58], hl: ["528", "380", "276", "724", "300"] }
  ];
  var GCC = { "682": 1, "784": 1, "414": 1, "634": 1, "048": 1 };
  function merc(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  window.MIGMap = { DEST: DEST, start: function (cv, sel) {
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var x, W, H, base, baseKey = "", view = DEST[sel].box.slice(), t = 0, run = true;
    function proj(lon, lat) { var R = Math.PI / 180, b = view, x0 = b[0] * R, x1 = b[2] * R, y0 = merc(b[1]), y1 = merc(b[3]); var k = Math.min(W / (x1 - x0), H / (y1 - y0)); var ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2; return [ox + (lon * R - x0) * k, H - oy - (merc(lat) - y0) * k]; }
    function init() { var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; W = Math.max(r.width, 10); H = Math.max(r.height, 10); cv.width = W * d; cv.height = H * d; x = cv.getContext("2d"); base = document.createElement("canvas"); base.width = cv.width; base.height = cv.height; baseKey = ""; }
    function drawBase() {
      var key = W + "x" + H; if (key === baseKey) return; baseKey = key;
      var d = window.devicePixelRatio || 1, b = base.getContext("2d"); b.setTransform(d, 0, 0, d, 0, 0);
      var g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#06263F"); g.addColorStop(1, "#04182A"); b.fillStyle = g; b.fillRect(0, 0, W, H);
      b.strokeStyle = "rgba(255,255,255,.05)"; b.lineWidth = 1;
      for (var lo = -20; lo <= 130; lo += 10) { var a1 = proj(lo, -20), a2 = proj(lo, 65); b.beginPath(); b.moveTo(a1[0], a1[1]); b.lineTo(a2[0], a2[1]); b.stroke(); }
      for (var la = -10; la <= 60; la += 10) { var c1 = proj(-20, la), c2 = proj(130, la); b.beginPath(); b.moveTo(c1[0], c1[1]); b.lineTo(c2[0], c2[1]); b.stroke(); }
      var hl = {}; DEST[sel].hl.forEach(function (h) { hl[h] = 1; });
      (window.WORLD || []).forEach(function (c) {
        var sa = c.id === "512", on = hl[c.id] && !sa; b.beginPath();
        c.c.forEach(function (poly) { poly.forEach(function (ring) { ring.forEach(function (pt, k) { var q = proj(pt[0], pt[1]); k ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1]); }); b.closePath(); }); });
        b.fillStyle = sa ? "#00843D" : on ? "rgba(210,23,42,.55)" : GCC[c.id] ? "#1E5A3A" : "#16362A"; b.fill("evenodd");
        b.strokeStyle = sa ? "#E2BE72" : "rgba(255,255,255,.22)"; b.lineWidth = sa ? 1.6 : .6; b.stroke();
      });
      var lf = Math.max(12, Math.min(20, W / 40)), hb = HUB[DEST[sel].o[0]], sl = proj(sel ? hb[0] : 54.1, sel ? hb[1] : 23.3); if (sel) sl[1] += 20 + lf + 8; b.font = "800 " + lf + "px Cairo, sans-serif"; b.textAlign = "center"; b.fillStyle = "rgba(255,255,255,.9)"; b.fillText(sel ? "عُمان" : "سلطنة عُمان", sl[0], sl[1]);
    }
    function frame() {
      t += .006; drawBase(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(base, 0, 0);
      var d = window.devicePixelRatio || 1; x.setTransform(d, 0, 0, d, 0, 0);
      var D = DEST[sel], fs = Math.max(11, Math.min(15, W / 55));
      D.d.forEach(function (dst, i) {
        var oh = HUB[D.o[i % D.o.length]], a = proj(oh[0], oh[1]), c = proj(dst[0], dst[1]);
        var mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, dx = c[0] - a[0], dy = c[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), m = [mx - dy * .22, my + dx * .22 - L * .08];
        x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], c[0], c[1]); x.strokeStyle = "rgba(226,190,114,.85)"; x.lineWidth = 2; x.setLineDash([6, 5]); x.lineDashOffset = -t * 60; x.stroke(); x.setLineDash([]);
        for (var k = 0; k < 2; k++) { var u = (t * .9 + k / 2 + i * .13) % 1, px = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * c[0], py = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * c[1]; x.fillStyle = k ? "#3DDC84" : "#E2BE72"; x.fillRect(px - 5, py - 3.5, 10, 7); }
        var pr = (t * 1.8 + i * .2) % 1; x.strokeStyle = "rgba(226,190,114," + (1 - pr) + ")"; x.lineWidth = 2; x.beginPath(); x.arc(c[0], c[1], 5 + pr * 14, 0, 7); x.stroke();
        x.fillStyle = "#E2BE72"; x.beginPath(); x.arc(c[0], c[1], 5, 0, 7); x.fill();
        x.font = "700 " + fs + "px Cairo, sans-serif"; x.textAlign = "center"; x.lineWidth = 3; x.strokeStyle = "rgba(4,24,42,.9)"; x.strokeText(dst[2], c[0], c[1] - 10); x.fillStyle = "#fff"; x.fillText(dst[2], c[0], c[1] - 10);
      });
      D.o.forEach(function (h) { var q = proj(HUB[h][0], HUB[h][1]); x.fillStyle = "rgba(61,220,132,.3)"; x.beginPath(); x.arc(q[0], q[1], 10 + (Math.sin(t * 8) + 1) * 3, 0, 7); x.fill(); x.fillStyle = "#3DDC84"; x.beginPath(); x.arc(q[0], q[1], 6, 0, 7); x.fill(); x.font = "800 " + fs + "px Cairo, sans-serif"; x.lineWidth = 3; x.strokeStyle = "rgba(4,24,42,.9)"; x.strokeText(HUB[h][2], q[0], q[1] + 20); x.fillStyle = "#3DDC84"; x.fillText(HUB[h][2], q[0], q[1] + 20); });
      x.font = "600 11px Cairo, sans-serif"; x.textAlign = "start"; x.fillStyle = "rgba(255,255,255,.55)"; x.fillText("المسارات تقريبية · حدود الدول: Natural Earth", 10, H - 10);
    }
    init(); frame();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { run = e[0].isIntersecting; }).observe(cv);
    (function loop() { if (run && !document.hidden && !reduced) frame(); requestAnimationFrame(loop); })();
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { init(); frame(); }, 150); });
  } };
})();
