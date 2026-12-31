# «شراكات صناعية» — industrial partnerships between member factories (owner 2026-12-31: the board of Made in Egypt Gate on every «Made in»
# platform). partners.html: the board (anonymous posts: kind, sector, governorate — never the company), «➕ انشر إعلاناً» (reviewed by the team
# from /admin before it goes live) and «إعلاناتي وطلباتي». Server: functions/_lib/partners.js (/api/me/partners*, schema/partners.sql).
# The owner's switch ships OFF: until he turns it on from /admin «شراكات صناعية», the page shows only «الخدمة دي مش متاحة دلوقتي»
# (data/partners-state.js: one cached GET of /api/me/partners/state). No main-menu item (the owner decides); reached from the member's
# dashboard and from the box on open tender pages, both shown only while the board is open. noindex and out of the sitemap (seo.part.py
# NOINDEX). Every text is Arabic first with its English twin in data/partners.js (TX / T), under translate="no", so data/i18n-en.js is
# untouched. ES5.
PAGES['partners'] = ('شراكات صناعية – صنع في عمان', '', COMMON_CSS + '''
.pth .wrap { padding-block: 34px 30px; }
.ptsec { padding: 22px 0 44px; min-height: 30vh; }
.pt4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 0 0 18px; }
.pt4 > div { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px; }
.pt4 b { display: block; color: var(--green-deep); margin-bottom: 4px; }
.pt4 p { color: var(--muted); font-size: .88rem; margin: 0; }
.ptc { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
.ptc h3 { margin: 6px 0 0; color: var(--green-deep); font-size: 1.05rem; }
.pttabs { display: flex; gap: 6px; flex-wrap: wrap; border-bottom: 1px solid var(--line); padding-bottom: 10px; }
.pttabs button { font: inherit; font-weight: 700; border: 1px solid var(--line); background: var(--bg); color: var(--fg); border-radius: 999px; padding: 7px 16px; cursor: pointer; }
.pttabs button[aria-selected="true"] { background: var(--green-deep); border-color: var(--green-deep); color: #fff; }
.ptbtn { display: inline-flex; align-items: center; gap: 6px; font: inherit; font-weight: 800; font-size: .9rem; border: 1px solid var(--green-deep); background: var(--green-deep); color: #fff; border-radius: 10px; padding: 8px 16px; cursor: pointer; text-decoration: none; }
.ptbtn.l { background: transparent; color: var(--green-deep); }
.ptbtn[disabled] { opacity: .55; cursor: default; }
.ptf { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ptf.ptw1 { grid-template-columns: 1fr; width: 100%; }
.ptf label { display: flex; flex-direction: column; gap: 5px; font-weight: 700; font-size: .88rem; }
.ptf .full { grid-column: 1 / -1; }
.ptf input, .ptf select, .ptf textarea, .ptflt input, .ptflt select { font: inherit; font-weight: 400; padding: 9px 11px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg); color: var(--fg); min-width: 0; }
.ptf textarea { min-height: 96px; resize: vertical; }
.ptf textarea[name="body"] { min-height: 150px; }
.ptflt { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 8px; }
.ptl { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ptp { border: 1px solid var(--line); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 8px; background: var(--bg); min-width: 0; }
.ptp h3 { margin: 0; font-size: 1.02rem; color: var(--fg); }
.ptp p { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
.ptmeta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; color: var(--muted); font-size: .8rem; }
.ptmeta a { color: var(--green-deep); font-weight: 700; }
.ptchip { display: inline-block; border-radius: 999px; padding: 2px 10px; font-size: .76rem; font-weight: 700; background: var(--sunken); color: var(--fg); }
.ptchip.k { background: var(--green-soft); color: var(--green-deep); }
.ptchip.ok { background: var(--green-soft); color: var(--green); }
.ptchip.w { background: #FFF4E0; color: #A86400; }
.ptkv { display: grid; grid-template-columns: auto 1fr; gap: 4px 10px; margin: 0; font-size: .88rem; }
.ptkv dt { font-weight: 800; color: var(--green-deep); }
.ptkv dd { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
.pta { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ptreq { border-top: 1px dashed var(--line); padding-top: 8px; display: flex; flex-direction: column; gap: 6px; }
.ptst { margin: 0; padding: 12px 14px; border-radius: 12px; font-weight: 700; }
.ptst.info { background: var(--sunken); color: var(--fg); }
.ptst.ok { background: var(--green-soft); color: var(--green); }
.ptst.warn { background: #FFF4E0; color: #A86400; }
.ptst.err { background: #FDECEE; color: #B42318; }
.ptnote { color: var(--muted); font-size: .84rem; margin: 0; }
@media (max-width: 860px) { .pt4 { grid-template-columns: 1fr 1fr; } .ptl { grid-template-columns: 1fr; } .ptflt { grid-template-columns: 1fr 1fr; } .ptflt input { grid-column: 1 / -1; } }
@media (max-width: 560px) { .pt4, .ptf { grid-template-columns: 1fr; } .ptc { padding: 14px; } }
''', '''<section class="phero pth" translate="no"><span class="bg" style="background-image:url(img/m3.jpg)"></span><div class="wrap">
<nav class="crumb"><a href="home.html" data-tx="home">الرئيسية</a> › <span data-tx="crumb">شراكات صناعية</span></nav>
<h1 data-tx="h1">شراكات صناعية</h1>
<p data-pt-on hidden data-tx="lead">ابحث عن شريك بين المصانع الأعضاء في المنصة: تحالف لدخول مناقصة، أو طاقة إنتاجية متاحة أو مطلوبة، أو وكيل للتصدير، أو شريك توسعة. يراجع فريق المنصة كل إعلان قبل نشره، والتعارف بين الطرفين يتم عن طريق المنصة.</p>
</div></section>
<section class="sec ptsec"><div class="wrap" translate="no">
<p class="ptst info" data-pt-off hidden data-tx="off">الخدمة دي مش متاحة دلوقتي.</p>
<div data-pt-on hidden>
<div class="pt4">
<div><b data-tx="k1">🤝 تحالف لدخول مناقصة</b><p data-tx="k1t">مناقصة كبيرة فيها بنود لا تنتجها؟ ابحث عن مصنع يغطيها وادخلا المناقصة معاً.</p></div>
<div><b data-tx="k2">🏭 طاقة إنتاجية</b><p data-tx="k2t">عندك خطوط متوقفة تصنّع عليها لغيرك، أو تحتاج مصنعاً ينتج لك.</p></div>
<div><b data-tx="k3">🌍 وكيل للتصدير</b><p data-tx="k3t">ابحث عن وكيل أو موزّع يفتح لك سوقاً خارج عُمان.</p></div>
<div><b data-tx="k4">📈 شريك توسعة</b><p data-tx="k4t">خط إنتاج جديد أو توسعة مصنع قائم مع شريك صناعي.</p></div>
</div>
<div id="ptApp"></div>
</div>
</div></section>
<script src="data/partners-state.js"></script><script src="data/partners.js"></script>''', '')
