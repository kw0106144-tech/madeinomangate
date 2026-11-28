/* Oman projects announced in published sources (MIG.PROJECTS_REAL, each with its source URL; EMPTY until the daily update adds them);
   The project list can later come from a licensed feed or from entries submitted on the platform. */
window.MIG = window.MIG || {};
MIG.REGIONS = ["محافظة مسقط","محافظة ظفار","محافظة مسندم","محافظة البريمي","محافظة الداخلية","محافظة شمال الباطنة","محافظة جنوب الباطنة","محافظة جنوب الشرقية","محافظة شمال الشرقية","محافظة الظاهرة","محافظة الوسطى"];
MIG.SECTORS = ["سكني", "تجاري", "بنية تحتية", "صناعي", "صحي", "تعليمي", "ضيافة وسياحة", "طاقة ومياه"];
MIG.STAGES = ["التخطيط", "التصميم", "طرح العقود", "الترسية", "التنفيذ", "التشطيبات", "مكتمل"];
// id, name, region, city, sector, stage(0-6), valueMillionSAR, owner, contractor, consultant, start, end, progress%, packages[[material, qty, unit, status]], updates[[date, text]]
MIG.PROJECTS = [];
// id, type(contractor|consultant), company label, projectId, material, qty, unit, region, deadlineDays, budget, notes
MIG.PROJECTS_REAL = [];
/* MIG.LEADS: EMPTY by the owner's decision (2026-11-26, as on Made in Egypt Gate): the 40 rows were expected supply items
   inferred from project stages, not requests issued by a buyer, so they are removed, not labelled. */
MIG.LEADS = [];
MIG.NEWS = [];
MIG.proj = function (id) { for (var i = 0; i < MIG.PROJECTS.length; i++) if (MIG.PROJECTS[i][0] === id) return MIG.PROJECTS[i]; return null; };
MIG.fmtVal = function (m) { if (m === null || m === undefined || m === "") return "غير معلنة"; return m >= 1000 ? (m / 1000).toFixed(m % 1000 ? 1 : 0) + " مليار" : m + " مليون"; };
MIG.money = function (m) { return (m === null || m === undefined || m === "") ? "قيمة غير معلنة" : MIG.fmtVal(m) + " ريال عماني"; };
/* the researched projects (with source URLs) are the project list */
if (MIG.PROJECTS_REAL && MIG.PROJECTS_REAL.length) {
  if (0) MIG.LEADS.forEach(function (l) { for (var i = 0; i < MIG.PROJECTS_REAL.length; i++) if (MIG.PROJECTS_REAL[i][2] === l[7]) { l[3] = MIG.PROJECTS_REAL[i][0]; return; } l[3] = MIG.PROJECTS_REAL[0][0]; });
  MIG.PROJECTS = MIG.PROJECTS_REAL;
  MIG.NEWS = MIG.PROJECTS.filter(function (p) { return p[14][0] && p[14][0][0]; }).map(function (p) { return [p[14][0][0], p[0], p[14][0][1]]; }).sort(function (a, b) { return a[0] < b[0] ? 1 : -1; }).slice(0, 80);
}
MIG.dAr = function (s) { if (!s) return ""; var p = String(s).split("-"); if (p.length < 2 || isNaN(+p[1])) return String(s); return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", p.length > 2 ? { day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" }).format(new Date(+p[0], +p[1] - 1, +(p[2] || 1))); };
