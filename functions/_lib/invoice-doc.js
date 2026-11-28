/* The customer's INVOICE («فاتورة», PDF) once the invoice is paid. Oman (owner 2026-11-28): «مفيش ضريبه», so a plain invoice: no VAT
   line, no VAT number, no tax QR. The values come only from the invoice row and the company's own registration form
   (inquiries.payload_json: company, address, governorate, P.O. box, CR, phone; the invoice's e-mail); a field the member did not give
   stays empty and its row is left out. The seller and its bank account are SELLER (tools/invoice/seller.json); functions/_lib/invoice-pdf.js
   draws them on the invoice page.
   - invoiceDocument(env, inv) -> {filename, bytes} | null (null while the invoice is not paid, carries a VAT the page cannot show, or
     while issuerReady() is false);
   - GET /api/pay/invoice-pdf?t=<payment token> (the customer's invoice page) or ?i=&k= (the owner's review page). */
import { ApiError, needDb, line, rateOk, ipHash, TOKEN_RX } from "./db.js";
import { invoicePdf, toBase64 } from "./invoice-pdf.js";
import { SELLER } from "./invoice-assets.js";
import { activationState } from "./pay-activate.js";

const GOVERNORATE = { MCT: ["Muscat", "مسقط"], DHO: ["Dhofar", "ظفار"], MUS: ["Musandam", "مسندم"], BUR: ["Al Buraimi", "البريمي"], DAK: ["Ad Dakhiliyah", "الداخلية"], BTN: ["North Al Batinah", "شمال الباطنة"], BTS: ["South Al Batinah", "جنوب الباطنة"], SHS: ["South Ash Sharqiyah", "جنوب الشرقية"], SHN: ["North Ash Sharqiyah", "شمال الشرقية"], DHA: ["Ad Dhahirah", "الظاهرة"], WUS: ["Al Wusta", "الوسطى"] };  // the 11 governorates of Oman
const AR = /[؀-ۿ]/;
const amt = m => (Math.round(Number(m) || 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* 2026/12/01, the day in Muscat */
const day = d => { try { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Muscat" }).formatToParts(d).map(x => [x.type, x.value])); return `${p.year}/${p.month}/${p.day}`; } catch (e) { return ""; } };

/* ISO 13616: an Oman IBAN is "OM" + 2 check digits + 3 digits (the bank) + 16 characters (23 in all), and its mod-97 checksum is 1 */
export const OM_IBAN_RX = /^OM\d{2}\d{3}[A-Z0-9]{16}$/;
export function ibanOk(iban) {
  const s = String(iban || "");
  if (!OM_IBAN_RX.test(s)) return false;
  const n = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  return [...n].reduce((r, d) => (r * 10 + +d) % 97, 0) === 1;
}
/* the invoice is issued only with the issuer's complete data: the operator's names, an account name and number, and a valid Oman IBAN
   that carries the account number; anything broken keeps every invoice at 503 invoice_pending instead of issuing a wrong one */
export const issuerReady = (s = SELLER) => {
  const b = (s && s.bank) || {};
  return !!(s && s.name_ar && s.name_en && b.account_name && b.bank) && ibanOk(b.iban) && String(b.iban).endsWith(String(b.account_no || "x").replace(/-/g, "")) && Number(s.vat_bp) === 0;
};

/* the invoice line, from the invoice record (its plan name and period are the plans' own, functions/_lib/inquiries.js PLANS):
   «الاشتراك في الباقة المميزة» / «منصة صنع في عمان – سنة واحدة»; together the line «الاشتراك في <الباقة> – منصة صنع في عمان – سنة واحدة» */
export function lineOf(inv) {
  const name = String(inv.plan_name_ar || inv.plan_name_en || inv.plan || "").trim(), days = Number(inv.period_days) || 365;
  const pkg = /^(ال)?باقة /.test(name) ? "الاشتراك في " + name : "الاشتراك في باقة " + name;
  const term = days === 365 ? "سنة واحدة" : days + " يوماً";
  return { package: pkg, description: SELLER.brand_ar + " – " + term, line: pkg + " – " + SELLER.brand_ar + " – " + term };
}

export async function invoiceValues(env, inv) {
  if (!inv || inv.status !== "paid") return null;
  let q = null; try { q = inv.inquiry_ref ? await env.DB.prepare("SELECT company, email, phone, governorate, payload_json FROM inquiries WHERE ref = ?").bind(inv.inquiry_ref).first() : null; } catch (e) { q = null; }
  let p = {}; try { p = JSON.parse((q && q.payload_json) || "{}") || {}; } catch (e) { p = {}; }
  const ar = AR.test(String(p.address || "")) || !p.address, mu = GOVERNORATE[String(p.governorate || (q && q.governorate) || "").toUpperCase()];
  const address = [p.address, mu ? mu[ar ? 1 : 0] : "", p.pob ? (ar ? "ص.ب " : "P.O. Box ") + p.pob : ""].filter(Boolean).join(ar ? "، " : ", ");
  const paid = new Date(inv.paid_at || inv.updated_at || Date.now());
  const st = await activationState(env, inv).catch(() => null);
  let period;
  if (st && st.status === "done" && st.plan_until) {
    const end = new Date(st.plan_until), start = new Date(end.getTime() - (Number(inv.period_days) || 365) * 86400000);
    period = `مدة الاشتراك: ${day(start)} - ${day(new Date(end.getTime() - 86400000))}`;
  } else {
    period = `مدة الاشتراك: ${Number(inv.period_days) || 365} يوماً من تاريخ التفعيل`;
  }
  const cur = SELLER.currency_ar || "ريال عماني";
  return {
    no: inv.no, date: day(paid), status: "مدفوعة",
    company: p.company || inv.company || (q && q.company) || "", address, cr: p.licence_no || "", tel: p.tel || (q && q.phone) || "", email: inv.email || p.email || "",
    ...lineOf(inv), period,
    qty: "1", unit: amt(inv.net_minor), amount: amt(inv.net_minor),
    subtotal: amt(inv.net_minor) + " " + cur, total: amt(inv.total_minor) + " " + cur,
    vat_bp: Number(inv.vat_bp) || 0,
  };
}

/* issued once the issuer's data is complete (issuerReady), and only for an invoice without VAT (the page has no VAT line: a
   subtotal that differs from the total would be printed as a lie) */
export const TEMPLATE_READY = issuerReady();
// o.ready: the tests only (to check the issued PDF while the issuer is not ready); every caller in the code passes nothing
export async function invoiceDocument(env, inv, o = {}) {
  if (!(o.ready != null ? o.ready : TEMPLATE_READY)) return null;
  const v = await invoiceValues(env, inv);
  if (!v || v.vat_bp !== 0 || Number(inv.vat_minor) || Number(inv.total_minor) !== Number(inv.net_minor)) return null;
  return { filename: `Invoice-${String(inv.no).replace(/[^A-Za-z0-9-]/g, "")}.pdf`, bytes: invoicePdf(v) };
}
export const asAttachment = doc => ({ filename: doc.filename, content: toBase64(doc.bytes) });

/* GET /api/pay/invoice-pdf: the paid invoice, for the customer (payment token) or the owner (review key) */
export async function invoicePdfResponse(env, request, url, byKey) {
  needDb(env);
  if (!(await rateOk(env, "invpdf|" + await ipHash(request, env), 30, 600))) throw new ApiError(429, "rate_limited", "طلبات كثيرة، حاول بعد قليل. / Too many requests, please try again shortly.");
  let inv = null;
  const t = line(url.searchParams.get("t"), 64);
  if (t) inv = TOKEN_RX.test(t) ? await env.DB.prepare("SELECT * FROM invoices WHERE pay_token = ?").bind(t).first() : null;
  else inv = await byKey(url.searchParams.get("i"), url.searchParams.get("k"));
  if (!inv) throw new ApiError(404, "not_found", "الفاتورة غير موجودة. / Invoice not found.");
  if (inv.status !== "paid") throw new ApiError(409, "not_paid", "الفاتورة تصدر بعد تأكيد وصول المبلغ. / The invoice is issued once the payment is confirmed.");
  const doc = await invoiceDocument(env, inv);
  if (!doc) throw new ApiError(503, "invoice_pending", "الفاتورة تصلكم من فريق المنصة. / The invoice is sent to you by the platform team.");
  return new Response(doc.bytes, { status: 200, headers: { "Content-Type": "application/pdf", "Content-Disposition": `${url.searchParams.get("dl") === "1" ? "attachment" : "inline"}; filename="${doc.filename}"`,
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
}
