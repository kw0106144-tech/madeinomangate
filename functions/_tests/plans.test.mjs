// node --test functions/_tests/plans.test.mjs — config/plans.json is THE one source of the five packages (owner decision 2026-11-27:
// the official price sheet; «سالم» only in the two partner packages). Every other place that states a fee, a product limit, a market or
// a page gate must agree with it, or this test fails before a deploy.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { PLANS } from "../_lib/inquiries.js";
import { NAMES as N } from "../_lib/names.js";
import { POSTS_A_MONTH } from "../_lib/partners.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = f => readFileSync(join(ROOT, f), "utf8");
const CFG = JSON.parse(read("config/plans.json"));
const lim = p => (p.products === null ? Infinity : p.products);

test("the server's invoice table (functions/_lib/inquiries.js) has the same fees and product limits", () => {
  for (const p of CFG.plans) {
    assert.ok(PLANS[p.key], p.key);
    assert.equal(PLANS[p.key].fee, p.fee, p.key + " fee");
    assert.equal(PLANS[p.key].products, lim(p), p.key + " products");
  }
  assert.deepEqual(Object.keys(PLANS).sort(), CFG.plans.map(p => p.key).sort());
});

test("«شراكات صناعية»: the posts a month of functions/_lib/partners.js are the config's «partners» of every plan", () => {
  for (const p of CFG.plans) { assert.equal(typeof p.partners, "number", p.key + " partners"); assert.equal(POSTS_A_MONTH[p.key], p.partners, p.key + " partners"); }
  assert.equal(POSTS_A_MONTH.visitor, 0);
});

test("the browser's plan rules (data/plan.js) have the same levels, limits, markets and page gates", () => {
  const sb = { window: {}, localStorage: { getItem: () => null, removeItem() {} }, document: { documentElement: { classList: { add() {}, remove() {} } }, createElement: () => ({}), head: { appendChild() {} } }, location: {}, sessionStorage: { getItem: () => null, setItem() {} } };
  vm.createContext(sb); vm.runInContext(read("data/plan.js"), sb);
  const M = sb.window.MIGPLAN; assert.ok(M && M.PL, "MIGPLAN.PL");
  for (const p of CFG.plans) {
    const q = M.PL[p.key];
    assert.equal(q.lv, p.lv, p.key + " lv"); assert.equal(q.products, lim(p), p.key + " products");
    assert.deepEqual([...q.markets], p.markets, p.key + " markets");
  }
  const src = read("data/plan.js"), m = /var FEAT = \{([^}]*)\}/.exec(src); assert.ok(m, "FEAT");
  const feat = Object.fromEntries(m[1].split(",").map(s => s.split(":").map(x => x.trim())).map(([k, v]) => [k, +v]));
  assert.deepEqual(feat, CFG.gates);
});

test("the register page takes its packages from the config and its product limits agree", () => {
  const src = read("register.part.py");
  assert.match(src, /'config', 'plans\.json'/);
  const l = /var LIM = \{([^}]*)\}/.exec(src); assert.ok(l, "LIM");
  const LIM = Object.fromEntries(l[1].split(",").map(s => s.split(":").map(x => x.trim())).map(([k, v]) => [k, v === "Infinity" ? Infinity : +v]));
  for (const p of CFG.plans) assert.equal(LIM[p.key], lim(p), p.key);
});

test((N.assistant.en + "'s prompt and knowledge base state the same fees and product limits, and " + N.advisor.en + " only for the partners"), () => {
  const prompt = read("docs/reem/system-prompt.md"), kb = read("docs/reem/knowledge-base.md");
  for (const p of CFG.plans) {
    const fee = p.fee.toLocaleString("en-US");
    assert.ok(prompt.includes(fee) && kb.includes(fee), p.key + " fee " + fee);
    if (p.products) { assert.ok(prompt.includes("up to " + p.products + " products"), p.key + " prompt products"); assert.ok(kb.includes("حتى " + p.products + " منت"), p.key + " kb products"); }
  }
  assert.equal(CFG.plans.filter(p => p.salem).map(p => p.key).join(","), "partner,strategic");
  assert.match(prompt, /«سالم» is ONLY in Core Partner and Strategic Partner/);
  assert.doesNotMatch(prompt + kb, /up to 30 products|حتى 30 منت/);
});

test((N.advisor.en + "'s knowledge base states the official fees and product limits"), () => {
  const kb = read("docs/salem/knowledge-base.md");
  for (const p of CFG.plans) {
    assert.ok(kb.includes(p.fee.toLocaleString("en-US") + " ريال عماني"), p.key + " fee");
    if (p.products) assert.ok(kb.includes("حتى " + p.products + " منت"), p.key + " products");
  }
  assert.doesNotMatch(kb, /السعودية|درهم|ريال سعودي|حتى 30 منت|جنة|الإمارات|ضريبة القيمة المضافة 5/);
});
