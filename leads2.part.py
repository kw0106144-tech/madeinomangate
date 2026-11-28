
# ---- separate pages: contractors' material requests / consultants' requests / one request / project news
def _leads_variant(key, kind, title, hero_img, crumb, h1, text):
    t = PAGES['leads']
    body = t[3].replace('<div class="seg2" id="tp">', '<div class="seg2" id="tp" hidden>')
    js = t[4].replace('var K = "";', 'var K = "%s";' % kind).replace('var h = (location.hash || "").slice(1); if (h === "contractors") K = "contractor"; if (h === "consultants") K = "consultant";', '')
    js = js.replace('$("#cnt").textContent = l.length + " طلب مواد";', '$("#cnt").textContent = l.length + (K === "consultant" ? " طلب من الاستشاريين" : " طلب مواد من المقاولين");')
    PAGES[key] = (title, 'projects', t[2], body, js)
    HEROS[key] = (hero_img, crumb, h1, text, '<a class="btn btn-gold" href="contact.html#rfq-form">انشر طلب مواد</a><a class="btn" style="background:rgba(255,255,255,.14);color:#fff" href="%s">%s</a>' % (('consultant-leads.html', 'طلبات الاستشاريين') if kind == 'contractor' else ('contractor-leads.html', 'طلبات المقاولين')))
_leads_variant('contractor-leads', 'contractor', 'طلبات المواد من المقاولين – صنع في عمان', 'm3.jpg', '<a href="projects.html">المشاريع</a> › طلبات المقاولين', 'طلبات المواد من المقاولين', 'مقاولون في مشاريع الدولة يطلبون مواد البناء والمعدات: الكمية والمحافظة والمهلة والميزانية لكل طلب.')
_leads_variant('consultant-leads', 'consultant', 'طلبات الاستشاريين – صنع في عمان', 'e3.jpg', '<a href="projects.html">المشاريع</a> › طلبات الاستشاريين', 'طلبات الاستشاريين', 'مكاتب استشارية تحدد مواصفات المواد في المشاريع وتبحث عن مصانع وطنية مؤهلة لإدراج منتجاتها ضمن قوائم الموردين والمواصفات.')

PAGES['lead'] = ('تفاصيل طلب المواد – صنع في عمان', 'projects', PCSS + '''
.ld { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 18px; align-items: start; }
.ldf { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.ldf div { background: var(--sunken); border-radius: 12px; padding: 10px 12px; } .ldf small { display: block; color: var(--muted); font-size: .74rem; } .ldf b { font-size: .95rem; }
@media (max-width: 900px) { .ld { grid-template-columns: 1fr; } .ldf { grid-template-columns: 1fr 1fr; } }
''', '''
<section class="phero"><span class="bg" style="background-image:url(img/m3.jpg)"></span><div class="wrap"><nav class="crumb"><a href="home.html">الرئيسية</a> › <a href="projects.html">المشاريع</a> › <a id="ldBack" href="contractor-leads.html">طلبات المواد</a></nav><h1 id="ldT">طلب مواد</h1><p id="ldS"></p><div class="acts"><button class="btn btn-gold" type="button" id="ldAsk">اطلب التواصل</button><a class="btn" style="background:rgba(255,255,255,.14);color:#fff" href="contact.html#rfq-form">أرسل عرض سعر</a></div></div></section>
<main class="wrap pbody2" id="top"><div class="ld" id="ld"></div></main>
''', LEAD_MODAL_JS + r'''
var id = (location.hash || "").slice(1).toUpperCase(), l = MIG.LEADS.filter(function (x) { return x[0] === id; })[0];
if (!l) { $("#ld").innerHTML = '<div class="card2">لم يُعثر على الطلب. <a href="contractor-leads.html">كل الطلبات ←</a></div>'; }
else {
  var p = MIG.proj(l[3]), cs = l[1] === "consultant";
  document.title = l[4] + " – طلب مواد"; $("#ldT").textContent = l[4] + " — " + (l[5] + " " + l[6]).trim();
  $("#ldS").textContent = (cs ? "طلب استشاري" : "طلب مقاول") + " · " + l[7] + " · يُغلق بعد " + l[8] + " يوم";
  $("#ldBack").href = cs ? "consultant-leads.html" : "contractor-leads.html"; $("#ldBack").textContent = cs ? "طلبات الاستشاريين" : "طلبات المقاولين";
  $("#ldAsk").onclick = function () { leadModal(l[0]); };
  var same = MIG.LEADS.filter(function (x) { return x[0] !== l[0] && (x[3] === l[3] || x[7] === l[7]); }).slice(0, 5);
  $("#ld").innerHTML = '<div style="display:flex;flex-direction:column;gap:16px;min-width:0"><div class="card2"><h2>بيانات الطلب</h2><div class="ldf"><div><small>المادة</small><b>' + l[4] + '</b></div><div><small>الكمية</small><b class="num">' + (l[5] + ' ' + l[6]).trim() + '</b></div><div><small>المحافظة</small><b>' + l[7] + '</b></div><div><small>الجهة المرتبطة بالمشروع</small><b>' + l[2] + '</b></div><div><small>المهلة</small><b class="num">' + l[8] + ' يوم</b></div><div><small>الميزانية التقديرية</small><b>' + (l[9] !== "—" && l[9] !== "غير معلنة" ? l[9] + " ريال عماني" : "غير معلنة") + '</b></div></div><p class="muted">' + l[10] + '</p><span class="locked">🔒 بيانات التواصل تظهر بعد موافقة الطرف الطالب، لمشتركي الباقة الأساسية فأعلى.</span></div>'
    + (p ? '<div class="card2"><h2>المشروع المرتبط</h2><a href="project.html#' + p[0] + '" style="font-weight:800">🏗️ ' + p[1] + '</a><span class="muted">' + p[3] + ' · ' + MIG.STAGES[p[5]] + ' · ' + MIG.money(p[6]) + '</span></div>' : '') + '</div>'
    + '<aside style="display:flex;flex-direction:column;gap:14px"><div class="card2"><h2>طلبات مشابهة</h2>' + (same.length ? same.map(function (x) { return '<a href="lead.html#' + x[0] + '" style="display:block;padding:8px 10px;border-radius:10px;background:var(--sunken);color:var(--fg)"><b style="font-size:.86rem">' + x[4] + '</b><br><small class="muted">' + x[7] + ' · ' + x[5] + ' ' + x[6] + '</small></a>'; }).join("") : '<span class="muted">لا توجد.</span>') + '</div><div class="card2"><h2>كل الطلبات</h2><a class="btn btn-line btn-sm" href="contractor-leads.html">طلبات المقاولين</a><a class="btn btn-line btn-sm" href="consultant-leads.html">طلبات الاستشاريين</a></div></aside>';
}
window.addEventListener("hashchange", function () { location.reload(); });
''')

PAGES['project-news'] = ('أخبار المشاريع – صنع في عمان', 'projects', PCSS + '''
.pn { display: flex; flex-direction: column; gap: 10px; }
.pn a { display: grid; grid-template-columns: 120px minmax(0, 1fr) auto; gap: 14px; align-items: center; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; color: var(--fg); transition: border-color .2s ease, transform .2s ease; }
.pn a:hover { border-color: var(--green); transform: translateY(-2px); }
.pn small { color: var(--muted); } .pn b { font-size: .95rem; line-height: 1.5; } .pn .go { color: var(--green); font-weight: 700; font-size: .84rem; white-space: nowrap; }
@media (max-width: 640px) { .pn a { grid-template-columns: 1fr; } }
''', '''
%HERO%
<main class="wrap pbody2" id="top"><div class="tools2"><input type="search" id="q" placeholder="ابحث في الأخبار…" aria-label="بحث"><select id="r" aria-label="المحافظة"></select></div><div class="pn" id="pn"></div></main>
''', r'''
$("#r").innerHTML = MIGREG.opts("");
function render() { var q = $("#q").value.trim(), r = $("#r").value; var l = MIG.NEWS.filter(function (n) { var p = MIG.proj(n[1]); return (!q || (n[2] + (p ? p[1] : "")).indexOf(q) > -1) && (!r || (p && MIGREG.of(p[2]) === r)); });
  $("#pn").innerHTML = l.length ? l.map(function (n) { var p = MIG.proj(n[1]); /* members only (owner 2026-11-28): a visitor sees the date and the project (the news text is a member's, data/opps.js) */
    if (!n[2]) return '<a href="project.html#' + n[1] + '" data-lk="1"><small class="num">📅 ' + MIG.dAr(n[0]) + '</small><span><b>' + (p ? p[1] : '') + '</b><br><small>' + (p ? '🏷️ ' + p[4] + ' · 📍 ' + p[3] : '') + '</small></span><span class="mig-lk">🔒 الخبر للأعضاء</span></a>';
    return '<a href="project.html#' + n[1] + '"><small class="num">📅 ' + MIG.dAr(n[0]) + '</small><span><b>' + n[2] + '</b><br><small>' + (p ? '🏗️ ' + p[1] + ' · 📍 ' + p[3] : '') + '</small></span><span class="go">المشروع ←</span></a>'; }).join("") : '<div class="card2">لا توجد أخبار بهذا البحث.</div>'; }
$("#pn").addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a || !window.MIGOPP || MIGOPP.full("projects")) return; if (!MIGOPP.go("projects", "أخبار المشاريع")) e.preventDefault(); });
$("#q").addEventListener("input", render); $("#r").addEventListener("change", render); render();
''')
HEROS['project-news'] = ('m1.jpg', '<a href="projects.html">المشاريع</a> › أخبار المشاريع', 'أخبار المشاريع', 'آخر التطورات في مشاريع عُمان: ترسيات، وبدء تنفيذ، ومراحل جديدة، مع رابط لكل مشروع وموادّه المطلوبة.', '<a class="btn btn-gold" href="projects.html">كل المشاريع</a>')
