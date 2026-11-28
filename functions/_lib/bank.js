// The platform's account for subscription payments (owner 2026-11-28: Bank Dhofar, account name «FEDERATION DIGITAL PLATFORM», the
// operator «منصة الاتحاد الرقمية»). The values live in ONE place, tools/invoice/seller.json: the invoice
// (SELLER, functions/_lib/invoice-assets.js) and the payment page's copy (data/bank.js) are both generated from it by
// tools/invoice/build_assets.py. They are shown only on the invoice and the payment page; the e-mails link to the payment page instead
// of listing them. The transfer reference the customer writes is the invoice number.
import { SELLER } from "./invoice-assets.js";

export const BANK = Object.freeze({
  account_name: SELLER.bank.account_name,
  account_no: SELLER.bank.account_no,
  iban: SELLER.bank.iban,
  swift: SELLER.bank.swift || "",
  bank: SELLER.bank.bank,
  bank_ar: SELLER.bank.bank_ar,
  country: SELLER.bank.country,
  country_ar: SELLER.bank.country_ar,
  currency: SELLER.currency || "OMR",
});
export const bankReady = () => !!(BANK.account_name && BANK.iban);

/* the e-mails' payment sentence, in one language: the bank details themselves are on the invoice page (the link that follows it) */
export function bankLines(lang) {
  const en = lang === "en";
  if (!bankReady()) return en ? "The platform team will send you the payment instructions for this invoice." : "يرسل لكم فريق المنصة تعليمات الدفع لهذه الفاتورة.";
  return en ? "How to pay, and the bank account for a transfer, are on the invoice page (the link below); a transfer receipt is uploaded on the same page."
    : "طريقة الدفع وبيانات الحساب البنكي للتحويل في صفحة الفاتورة (الرابط أدناه)، ومن نفس الصفحة ترفعون إيصال التحويل.";
}
