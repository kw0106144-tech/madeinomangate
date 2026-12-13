// node --test functions/_tests/intl-label.test.mjs — records from other countries are labelled «دولية» (owner 2026-12-13 «بدل محلية اكتب
// دولية»): data/regions.js MIGREG.intl / intlLabel decide it from a record's own fields only (no Omani governorate + a country that is not
// Oman, or a market of its own other than the local one), data/registry.js puts the label where the governorate of a local award is (and
// in the award's column 9), and the opportunities found outside the platform carry intl: true (functions/_lib/webopps.js isIntl).
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { isIntl, teaser } from "../_lib/webopps.js";

const read = f => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
function box(lang, files) {
  const b = { MIGLANG: lang }; b.window = b; vm.createContext(b);
  for (const f of files) vm.runInContext(read(f), b);
  return b;
}

test("the rule: a record's own fields, never its title", () => {
  const R = box("ar", ["data/regions.js"]).MIGREG;
  const tr = { title_ar: "طرق في إسطنبول", region_code: null, country_ar: "تركيا", country_en: "Turkiye", market: "asia" };
  assert.equal(JSON.stringify(R.intl(tr)), JSON.stringify({ ar: "تركيا", en: "Turkiye" }));
  assert.equal(R.intlLabel(tr), "دولية · تركيا");
  assert.equal(R.intlLabel(tr, "en"), "International · Turkiye");
  assert.equal(R.intl({ region_code: "MCT", title_ar: "مشروع في دبي", country_ar: "" }), null, "an Omani governorate is local");
  assert.equal(R.intl({ region_code: "DHO", country_ar: "تركيا" }), null, "an Omani governorate wins over a stray country");
  assert.equal(R.intl({ region_code: null, market: "local" }), null);
  assert.equal(R.intl({ region_code: null, market: "om" }), null);
  assert.equal(R.intl({ region_code: null, title_ar: "توريد معدات إلى ألمانيا" }), null, "nothing in its fields: left as it is");
  for (const c of ["عُمان", "عمان", "سلطنة عُمان", "سلطنة عمان"]) assert.equal(R.intl({ country_ar: c }), null, c);
  for (const c of ["Oman", "Sultanate of Oman", "OM"]) assert.equal(R.intl({ country_en: c }), null, c);
  assert.equal(R.intl({ country_ar: "عُمان", market: "gulf" }), null);
  assert.equal(R.intlLabel({ country_ar: "الأردن", city: "عمّان" }), "دولية · الأردن", "Amman is not Oman");
  assert.equal(R.intlLabel({ country_ar: "السعودية", country_en: "Saudi Arabia", market: "gulf" }), "دولية · السعودية", "a Gulf country is abroad here");
  assert.equal(JSON.stringify(R.intl({ market: "africa" })), JSON.stringify({ ar: "", en: "" }), "a market abroad without a country");
  assert.equal(R.intlLabel({ market: "africa" }), "دولية");
  assert.equal(R.intlLabel({ market: "africa" }, "en"), "International");
  assert.equal(R.intlLabel({ region_code: "BTN" }), "");
  assert.equal(R.intl(null), null); assert.equal(R.intlLabel(undefined), "");
  assert.equal(box("en", ["data/regions.js"]).MIGREG.intlLabel(tr), "International · Turkiye", "the page's language by default");
});

test("the data: every award / notice / news item abroad is labelled, no local one", () => {
  const b = box("ar", ["data/regions.js", "data/real.js"]), R = b.MIGREG, D = b.REAL;
  const aw = D.awards.filter(a => R.intl(a));
  assert.ok(aw.length > 0);
  for (const a of D.awards) {
    if (R.by[a.region_code]) assert.equal(R.intl(a), null, a.title_ar);
    else if (a.country_ar && !/عُ?مان$/.test(a.country_ar)) assert.ok(R.intl(a), a.title_ar);
    if (a.market === "local" && !a.country_ar) assert.equal(R.intl(a), null, "a local award: " + a.title_ar);
  }
  for (const t of D.tenders_intl) assert.ok(R.intlLabel(t).startsWith("دولية"), t.title_ar);
  for (const t of D.tenders) assert.equal(R.intl(t), null, "REAL.tenders is this country's list: " + t.title_ar);
  for (const n of D.news) {
    if (R.by[n.region_code]) assert.equal(R.intl(n), null);
    if (!n.country_ar && !n.country_en && !n.market) assert.equal(R.intl(n), null, "a news item without a country stays as it is");
  }
});

test("winners: data/registry.js shows «دولية · <country>» where the governorate of a local award is, and keeps it in column 9", () => {
  const b = box("ar", ["data/regions.js", "data/real.js", "data/registry.js"]), REG = b.REG, A = b.REAL.awards;
  assert.equal(REG.awards.length, A.length);
  A.forEach((a, k) => {
    const w = REG.awards[k], c = REG.c(w[3]), g = REG.a(w[2]);
    assert.equal(w[1], a.title_ar);
    if (b.MIGREG.intl(a)) { assert.equal(w[9], "دولية · " + a.country_ar); assert.equal(c[3], w[9]); assert.equal(g[3], w[9]); }
    else { assert.equal(w[9], ""); assert.equal(c[3], a.region_code ? b.MIGREG.name(a.region_code) : b.MIGREG.country); }
  });
  const en = box("en", ["data/regions.js", "data/real.js", "data/registry.js"]);
  const k = A.findIndex(a => a.country_en === "Turkiye");
  if (k > -1) assert.equal(en.REG.awards[k][9], "International · Turkiye");
});

test("the opportunities found outside: a country abroad (or Africa / Asia / Europe) is marked intl, Oman and the Gulf / Arab groups are not", () => {
  assert.equal(isIntl({ market: "ae" }), true); assert.equal(isIntl({ market: "sa" }), true); assert.equal(isIntl({ market: "europe" }), true);
  for (const m of ["om", "", null, "gulf", "gcc", "arab", "local"]) assert.equal(isIntl({ market: m }), false, String(m));
  const row = { id: "w1", kind: "tenders", title: "t", place: "الإمارات", market: "ae", sector: "s", deadline: "2026-12-30", created_day: "2026-12-13" };
  assert.equal(teaser(row).intl, true);
  assert.equal("intl" in teaser({ ...row, market: "om", place: "مسقط" }), false, "an Omani row's teaser is unchanged");
  assert.equal(teaser({ ...row, kind: "buyers" }).intl, true);
});
