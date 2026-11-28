/* 3D-style interactive map of Oman's industrial cities, industrial areas, free zones, ports and tech parks.
   Needs data/world.js (WORLD, country "512" = Oman) and data/zones.js (MIGZONES).
   Usage: MIGSAMap.mount(element, { bubbles: [{ name, lat, lon, count }], onBubble: fn }) */
(function () {
  var TYPES = {
    free_zone: ["مناطق حرة", "#1F7FB8"],
    industrial_city: ["مدن صناعية", "#D2172A"],
    industrial_area: ["مناطق صناعية", "#D9663B"],
    port_zone: ["موانئ ومناطق لوجستية", "#7A4FB5"],
    tech_park: ["مجمعات تقنية وعلمية", "#0E9AA7"],
    other: ["مواقع أخرى", "#64748B"]
  };
  /* governorate label anchors [lon, lat] */
  var REG_LBL = { MCT: [58.30, 23.35], DHO: [53.90, 18.10], MUS: [56.30, 25.95], BUR: [55.90, 24.10], DAK: [57.30, 22.55], BTN: [56.70, 24.05], BTS: [57.55, 23.55], SHS: [59.10, 21.70], SHN: [58.30, 22.15], DHA: [56.20, 22.95], WUS: [56.60, 19.90] };
  /* neighbouring countries drawn for context (Natural Earth ISO numeric ids) */
  var NEI = ["682", "784", "887", "364"];
  var CSS = ''
    + '.samap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:stretch}'
    + '.samap .sm-stage{position:relative;border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#0f3d63 0%,#0a2740 60%,#071b2c 100%);min-height:420px;perspective:1400px;border:1px solid rgba(210,23,42,.35)}'
    + '.samap .sm-tilt{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .25s ease-out}'
    + '.samap svg{width:100%;height:100%;display:block}'
    + '.samap .sm-bar{position:absolute;top:12px;inset-inline:12px;z-index:3;display:flex;gap:6px;flex-wrap:wrap}'
    + '.samap .sm-bar button{font:inherit;font-size:.78rem;font-weight:700;border:1px solid rgba(255,255,255,.25);background:rgba(7,27,44,.6);color:#fff;border-radius:99px;padding:4px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;backdrop-filter:blur(4px)}'
    + '.samap .sm-bar button i{width:9px;height:9px;border-radius:50%;display:inline-block}'
    + '.samap .sm-bar button.on{background:#fff;color:#005A2B;border-color:#fff}'
    + '.samap .sm-tip{position:absolute;z-index:4;pointer-events:none;background:#fff;color:#0F172A;border-radius:10px;padding:6px 10px;font-size:.78rem;font-weight:700;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:translate(50%,-120%);white-space:nowrap;opacity:0;transition:opacity .15s}'
    + '.samap .sm-tip small{display:block;font-weight:600;color:#64748B}'
    + '.samap .sm-count{position:absolute;bottom:10px;inset-inline-start:12px;z-index:3;color:rgba(255,255,255,.75);font-size:.74rem}'
    + '.samap .sm-side{display:flex;flex-direction:column;gap:10px;min-width:0}'
    + '.samap .sm-card{background:var(--surface,#fff);border:1px solid var(--line,#E2E8F0);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:6px;border-top:4px solid #00843D}'
    + '.samap .sm-card h4{margin:0;font-size:1rem;line-height:1.45}'
    + '.samap .sm-card .k{font-size:.72rem;font-weight:800;color:#64748B}'
    + '.samap .sm-card p{margin:0;font-size:.82rem;color:var(--muted,#64748B)}'
    + '.samap .sm-card .tags{display:flex;gap:4px;flex-wrap:wrap}.samap .sm-card .tags span{font-size:.72rem;background:var(--green-soft,#EEF9F2);color:var(--green,#00843D);border-radius:99px;padding:1px 8px;font-weight:700}'
    + '.samap .sm-card .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.samap .sm-card .acts a{font-size:.78rem;font-weight:700}'
    + '.samap .sm-list{flex:1;min-height:0;max-height:300px;overflow:auto;background:var(--surface,#fff);border:1px solid var(--line,#E2E8F0);border-radius:16px;padding:6px}'
    + '.samap .sm-list button{width:100%;text-align:start;font:inherit;font-size:.8rem;border:0;background:transparent;border-radius:8px;padding:6px 8px;cursor:pointer;display:grid;grid-template-columns:10px 1fr auto;gap:8px;align-items:center;color:var(--fg,#0F172A)}'
    + '.samap .sm-list button:hover,.samap .sm-list button.on{background:var(--sunken,#F1F5F9)}'
    + '.samap .sm-list button i{width:10px;height:10px;border-radius:50%}.samap .sm-list button small{color:#94A3B8;font-size:.7rem}'
    + '.samap .pin{cursor:pointer}.samap .pin .ring{transform-box:fill-box;transform-origin:center;animation:smpulse 2.4s ease-out infinite}'
    + '.samap .pin.sel .head{stroke:#fff;stroke-width:3}.samap .pin:hover .head{stroke:#fff;stroke-width:2}'
    + '@keyframes smpulse{0%{transform:scale(.4);opacity:.9}100%{transform:scale(2.4);opacity:0}}'
    + '.samap .rise{animation:smrise 1.1s cubic-bezier(.2,.8,.2,1) both}@keyframes smrise{from{transform:translateY(26px);opacity:0}to{transform:none;opacity:1}}'
    + '@media (max-width:900px){.samap{grid-template-columns:1fr}.samap .sm-stage{min-height:340px}.samap .sm-list{max-height:220px}.samap .sm-bar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.samap .sm-bar::-webkit-scrollbar{display:none}.samap .sm-bar button{flex:none}.samap .sm-tilt{top:34px}}'
    + '@media (prefers-reduced-motion:reduce){.samap .pin .ring,.samap .rise{animation:none}}';
  function inject() { if (document.getElementById("samap-css")) return; var s = document.createElement("style"); s.id = "samap-css"; s.textContent = CSS; document.head.appendChild(s); }
  function merc(lat) { var r = lat * Math.PI / 180; return Math.log(Math.tan(Math.PI / 4 + r / 2)); }
  function feat(id) { for (var i = 0; i < WORLD.length; i++) if (WORLD[i].id === id) return WORLD[i]; return null; }

  function mount(root, opts) {
    opts = opts || {};
    if (!root || !window.WORLD || !window.MIGZONES) return;
    inject();
    var W = 1000, H = 640, BOX = [46.0, 16.2, 66.0, 26.8];
    var x0 = BOX[0], x1 = BOX[2], y0 = merc(BOX[1]), y1 = merc(BOX[3]);
    var TILT = 0.66, THICK = 14;
    function P(lon, lat) {
      var nx = (lon - x0) / (x1 - x0), ny = (y1 - merc(lat)) / (y1 - y0);
      var persp = 0.86 + 0.14 * ny; /* far edge (north) slightly narrower */
      var x = W / 2 + (nx - 0.5) * W * 0.98 * persp;
      var y = 40 + ny * (H - 90) * TILT / 0.66 * 0.92;
      return [x, y];
    }
    function path(f) {
      var d = "";
      f.c.forEach(function (poly) { poly.forEach(function (ring) { ring.forEach(function (pt, i) { var p = P(pt[0], pt[1]); d += (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }); d += "Z"; }); });
      return d;
    }
    var sa = feat("512"); if (!sa) return;
    var saD = path(sa);
    var nei = NEI.map(function (id) { var f = feat(id); return f ? '<path d="' + path(f) + '" fill="#123a5a" stroke="#2c5a80" stroke-width=".8"/>' : ""; }).join("");
    var ext = ""; for (var k = THICK; k >= 1; k--) { var c = Math.round(20 + (THICK - k) * 1.6); ext += '<path d="' + saD + '" transform="translate(0 ' + k + ')" fill="rgb(' + (6 + c * 0.2 | 0) + ',' + (40 + c) + ',' + (24 + c * 0.5 | 0) + ')"/>'; }
    var grid = ""; for (var gx = 46; gx <= 66; gx += 1) { var a = P(gx, 16.2), b = P(gx, 26.8); grid += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }
    for (var gy = 17; gy <= 26; gy += 1) { var c1 = P(46, gy), c2 = P(66, gy); grid += '<line x1="' + c1[0] + '" y1="' + c1[1] + '" x2="' + c2[0] + '" y2="' + c2[1] + '"/>'; }
    var labels = Object.keys(REG_LBL).map(function (code) { var p = P(REG_LBL[code][0], REG_LBL[code][1]); var nm = window.MIGREG ? MIGREG.name(code) : code; return '<a href="region.html#' + code + '"><text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" font-size="13" font-weight="700" fill="rgba(255,255,255,.55)" style="paint-order:stroke" stroke="rgba(6,40,24,.6)" stroke-width="3">' + nm + '</text></a>'; }).join("");
    var Z = MIGZONES.filter(function (z) { return z.lat && z.lon; });
    root.innerHTML = '<div class="samap"><div class="sm-stage"><div class="sm-bar"></div><div class="sm-tilt"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="خريطة المناطق الصناعية والحرة والموانئ في سلطنة عُمان">'
      + '<defs><linearGradient id="smTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FA968"/><stop offset="1" stop-color="#00843D"/></linearGradient><clipPath id="smClip"><path d="' + saD + '"/></clipPath><filter id="smGlow"><feGaussianBlur stdDeviation="6"/></filter></defs>'
      + '<g opacity=".9">' + nei + '</g>'
      + '<path d="' + saD + '" transform="translate(0 ' + (THICK + 10) + ')" fill="#000" opacity=".35" filter="url(#smGlow)"/>'
      + '<g class="rise">' + ext + '<path d="' + saD + '" fill="url(#smTop)" stroke="#D2172A" stroke-width="1.6"/><g clip-path="url(#smClip)" stroke="rgba(255,255,255,.12)" stroke-width="1">' + grid + '</g>' + labels + '<g class="bubs"></g><g class="pins"></g></g>'
      + '</svg></div><div class="sm-tip"></div><span class="sm-count"></span></div><div class="sm-side"><div class="sm-card"></div><div class="sm-list"></div></div></div>';
    var bubs = root.querySelector(".bubs"), BB = opts.bubbles || [];
    if (BB.length) { var bmax = Math.max.apply(null, BB.map(function (b) { return b.count; })) || 1; bubs.innerHTML = BB.filter(function (b) { return b.count > 0 && b.lat; }).map(function (b, i) { var p = P(b.lon, b.lat), r = 7 + Math.sqrt(b.count / bmax) * 24; return '<g class="bub" data-b="' + BB.indexOf(b) + '" style="cursor:pointer;animation:smrise .6s ease ' + (0.3 + i * 0.02) + 's both"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="rgba(255,255,255,.22)" stroke="#FFFFFF" stroke-width="1.5"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" font-size="' + (r > 14 ? 12 : 9) + '" font-weight="800" fill="#fff" style="paint-order:stroke" stroke="rgba(6,40,24,.7)" stroke-width="3">' + b.count + '</text></g>'; }).join(""); bubs.addEventListener("click", function (e) { var g = e.target.closest(".bub"); if (g && opts.onBubble) opts.onBubble(BB[+g.dataset.b]); }); bubs.addEventListener("mousemove", function (e) { var g = e.target.closest(".bub"); if (!g) return; var b = BB[+g.dataset.b], r = st.getBoundingClientRect(); tip.innerHTML = b.name + '<small>' + b.count + ' فرصة ومشروع</small>'; tip.style.right = (r.right - e.clientX) + "px"; tip.style.top = (e.clientY - r.top) + "px"; tip.style.left = "auto"; tip.style.opacity = 1; }); bubs.addEventListener("mouseleave", function () { tip.style.opacity = 0; }); }
    var st = root.querySelector(".sm-stage"), tilt = root.querySelector(".sm-tilt"), tip = root.querySelector(".sm-tip"), pins = root.querySelector(".pins"), card = root.querySelector(".sm-card"), list = root.querySelector(".sm-list"), bar = root.querySelector(".sm-bar"), cnt = root.querySelector(".sm-count");
    var used = {}; Z.forEach(function (z) { used[z.type in TYPES ? z.type : "other"] = 1; });
    var filt = "";
    bar.innerHTML = '<button type="button" class="on" data-t="">الكل</button>' + Object.keys(TYPES).filter(function (t) { return used[t]; }).map(function (t) { return '<button type="button" data-t="' + t + '"><i style="background:' + TYPES[t][1] + '"></i>' + TYPES[t][0] + '</button>'; }).join("");
    function ty(z) { return TYPES[z.type] ? z.type : "other"; }
    function vis() { return Z.filter(function (z) { return !filt || ty(z) === filt; }).sort(function (a, b) { return b.lat - a.lat; }); }
    var sel = null;
    function drawPins() {
      var l = vis();
      pins.innerHTML = l.map(function (z, i) {
        var p = P(z.lon, z.lat), t = ty(z), col = TYPES[t][1], h = t === "industrial_city" ? 40 : t === "free_zone" ? 34 : t === "port_zone" || t === "tech_park" ? 30 : 24;
        return '<g class="pin' + (z === sel ? " sel" : "") + '" data-i="' + Z.indexOf(z) + '" style="animation:smrise .6s ease ' + (0.4 + i * 0.03) + 's both"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="9" ry="4" fill="rgba(0,0,0,.35)"/><ellipse class="ring" cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="3.6" fill="none" stroke="' + col + '" stroke-width="2"/><line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + p[0] + '" y2="' + (p[1] - h) + '" stroke="' + col + '" stroke-width="2.4"/><circle class="head" cx="' + p[0] + '" cy="' + (p[1] - h) + '" r="' + (t === "industrial_area" || t === "other" ? 6 : 7) + '" fill="' + col + '"/><circle cx="' + (p[0] - 2) + '" cy="' + (p[1] - h - 2) + '" r="2" fill="rgba(255,255,255,.7)"/></g>';
      }).join("");
      cnt.textContent = l.length + " موقعاً على الخريطة · المواقع تقريبية";
      list.innerHTML = l.map(function (z) { return '<button type="button" data-i="' + Z.indexOf(z) + '"' + (z === sel ? ' class="on"' : '') + '><i style="background:' + TYPES[ty(z)][1] + '"></i><span>' + z.name_ar + '</span><small>' + (window.MIGREG ? MIGREG.name(z.region_code) : z.city || "") + '</small></button>'; }).join("");
    }
    function show(z) {
      sel = z; var t = ty(z);
      card.style.borderTopColor = TYPES[t][1];
      card.innerHTML = '<span class="k">' + TYPES[t][0] + (z.status_ar ? ' · ' + z.status_ar : '') + '</span><h4>' + z.name_ar + '</h4><p>📍 ' + (z.city || "") + (window.MIGREG && z.region_code ? ' · محافظة ' + MIGREG.name(z.region_code) : '') + (z.area_text ? ' · ' + z.area_text : '') + '</p>' + (z.focus_sectors_ar && z.focus_sectors_ar.length ? '<div class="tags">' + z.focus_sectors_ar.map(function (s) { return '<span>' + s + '</span>'; }).join("") + '</div>' : '') + '<div class="acts">' + (z.region_code ? '<a href="region.html#' + z.region_code + '">صفحة المحافظة ←</a>' : '') + '<a href="factories.html" data-city="' + (z.city || z.name_ar) + '">مصانع المنطقة ←</a>' + (z.source_url ? '<a href="' + z.source_url + '" target="_blank" rel="noopener">المصدر ↗</a>' : '') + '</div>';
      drawPins();
    }
    function intro() { card.style.borderTopColor = "#00843D"; card.innerHTML = '<span class="k">خريطة تفاعلية</span><h4>المناطق الصناعية والحرة والموانئ</h4><p>' + Z.length + ' موقعاً في المحافظات الإحدى عشرة. اضغط على أي دبوس أو اختر من القائمة لعرض تفاصيله، وحرّك المؤشر فوق الخريطة.</p><div class="tags">' + Object.keys(TYPES).filter(function (t) { return used[t]; }).map(function (t) { return '<span style="background:' + TYPES[t][1] + '22;color:' + TYPES[t][1] + '">' + TYPES[t][0] + ' (' + Z.filter(function (z) { return ty(z) === t; }).length + ')</span>'; }).join("") + '</div>'; }
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; filt = b.dataset.t; [].forEach.call(bar.children, function (x) { x.classList.toggle("on", x === b); }); if (sel && filt && ty(sel) !== filt) { sel = null; intro(); } drawPins(); });
    pins.addEventListener("click", function (e) { var g = e.target.closest(".pin"); if (g) show(Z[+g.dataset.i]); });
    list.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(Z[+b.dataset.i]); });
    root.addEventListener("click", function (e) { var a = e.target.closest("[data-city]"); if (a) { try { sessionStorage.setItem("mig-city", a.dataset.city); } catch (x) {} } });
    pins.addEventListener("mousemove", function (e) { var g = e.target.closest(".pin"); if (!g) { tip.style.opacity = 0; return; } var z = Z[+g.dataset.i], r = st.getBoundingClientRect(); tip.innerHTML = z.name_ar + '<small>' + TYPES[ty(z)][0] + '</small>'; tip.style.right = (r.right - e.clientX) + "px"; tip.style.top = (e.clientY - r.top) + "px"; tip.style.left = "auto"; tip.style.transform = "translate(50%,-120%)"; tip.style.opacity = 1; });
    pins.addEventListener("mouseleave", function () { tip.style.opacity = 0; });
    var red = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!red) {
      st.addEventListener("mousemove", function (e) { var r = st.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; tilt.style.transform = "rotateX(" + (8 - dy * 8) + "deg) rotateY(" + (dx * 8) + "deg)"; });
      st.addEventListener("mouseleave", function () { tilt.style.transform = "rotateX(8deg)"; });
      tilt.style.transform = "rotateX(8deg)";
    }
    intro(); drawPins();
  }
  window.MIGSAMap = { mount: mount, types: TYPES };
  window.MIGSAMap.show = null;
})();
