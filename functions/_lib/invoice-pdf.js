/* The customer's INVOICE («فاتورة») as a PDF (one A4 page, Arabic, right to left), written here with no library: the blank invoice page
   of tools/invoice/template.py as the background picture, and on top as real text (searchable, copyable), in the template's own font
   (Cairo): the invoice's values and the platform's bank account (SELLER, tools/invoice/seller.json). Oman (owner 2026-11-28): no VAT,
   so no VAT line, no VAT number and no tax QR. Arabic is shaped and ordered right to left here.
   invoicePdf(values) -> Uint8Array. The values are the invoice's own data (functions/_lib/invoice-doc.js): nothing is invented here. */
import { BG, LAYOUT, SELLER, FONTS, AR_FORMS } from "./invoice-assets.js";

const [PW, PH] = LAYOUT.page;
const COLOR = { text: "0.114 0.114 0.106", brand: "0.541 0.082 0.22", muted: "0.353 0.353 0.345", white: "1 1 1" };   // brand = the site's maroon #00843D
/* the seller's own lines: always the issuer's, never a value from the request */
export const SELLER_VALUES = Object.freeze({ b_name: SELLER.bank.account_name, b_account: SELLER.bank.account_no, b_iban: SELLER.bank.iban, b_swift: SELLER.bank.swift || "",
  b_bank: SELLER.bank.bank_ar + " – " + SELLER.bank.bank, b_country: SELLER.bank.country_ar + " – " + SELLER.bank.country });

/* ---------- Arabic: contextual forms, lam-alef, right-to-left order ---------- */
const AR = /[؀-ۿﭐ-﷿ﹰ-﻿]/;
const MARK = /[ً-ٰٟۖ-ۭ]/;      // diacritics: not drawn (names and addresses rarely carry them)
const forms = cp => AR_FORMS.forms[cp];
const joinsNext = cp => cp === 0x0640 || !!(forms(cp) && forms(cp)[2]);   // has an initial form = dual joining
const joins = cp => cp === 0x0640 || !!forms(cp);
export function shapeArabic(s) {
  const cps = Array.from(String(s).replace(new RegExp(MARK.source, "g"), "")).map(c => c.codePointAt(0)), out = [];
  for (let i = 0; i < cps.length; i++) {
    const c = cps[i], prev = cps[i - 1], next = cps[i + 1];
    const fromPrev = prev != null && joinsNext(prev) && joins(c);
    if (c === 0x0644 && AR_FORMS.lamAlef[next]) { out.push(AR_FORMS.lamAlef[next][fromPrev ? 1 : 0]); i++; continue; }
    const f = forms(c);
    if (!f) { out.push(c); continue; }
    const toNext = joinsNext(c) && next != null && joins(next);
    const k = fromPrev && toNext ? 3 : fromPrev ? 1 : toNext ? 2 : 0;
    out.push(f[k] || f[0] || c);
  }
  return out;
}
const MIRROR = { 40: 41, 41: 40, 91: 93, 93: 91, 123: 125, 125: 123, 60: 62, 62: 60, 171: 187, 187: 171 };
/* logical -> visual order for a right-to-left line: Arabic runs reversed, Latin words and numbers kept left to right */
export function visualRtl(cps) {
  const type = c => (c >= 0x0600 && c <= 0x06FF) || (c >= 0xFB50 && c <= 0xFEFF) ? "R" : /[\p{L}\p{N}]/u.test(String.fromCodePoint(c)) ? "L" : "N";
  const t = cps.map(type);
  for (let i = 0; i < t.length; i++) if (t[i] === "N") { // a neutral between two Latin characters stays Latin; else right to left
    let a = i - 1; while (a >= 0 && t[a] === "N") a--; let b = i + 1; while (b < t.length && t[b] === "N") b++;
    t[i] = a >= 0 && b < t.length && t[a] === "L" && t[b] === "L" ? "L" : "R";
  }
  const runs = [];
  for (let i = 0; i < cps.length; i++) { if (runs.length && runs[runs.length - 1].t === t[i]) runs[runs.length - 1].c.push(cps[i]); else runs.push({ t: t[i], c: [cps[i]] }); }
  return runs.reverse().flatMap(r => (r.t === "R" ? r.c.slice().reverse().map(c => MIRROR[c] || c) : r.c));
}

/* ---------- text -> glyphs ---------- */
function glyphs(font, cps) {
  const F = FONTS[font], g = [];
  for (const c of cps) { const id = F.cmap[c]; g.push(id == null ? (F.cmap[63] || 0) : id); }   // a missing character becomes «?»
  return g;
}
const width = (font, g, size) => g.reduce((a, id) => a + (FONTS[font].adv[id] || 0), 0) * size / FONTS[font].upem;
function layoutValue(text, font, size, maxW) {
  let s = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  if (!s) return null;
  const rtl = AR.test(s);
  const cps = rtl ? visualRtl(shapeArabic(s)) : Array.from(s).map(c => c.codePointAt(0));
  let g = glyphs(font, cps), sz = size;
  const pairs = g.map((id, i) => [id, cps[i]]).concat([[glyphs(font, [0x2026])[0], 0x2026]]);
  while (width(font, g, sz) > maxW && sz > 6.5) sz -= 0.25;
  if (width(font, g, sz) > maxW) { // still too long: cut it, with «…»
    const ell = glyphs(font, [0x2026]);
    while (g.length > 1 && width(font, (rtl ? ell.concat(g) : g.concat(ell)), sz) > maxW) g = rtl ? g.slice(1) : g.slice(0, -1);
    g = rtl ? ell.concat(g) : g.concat(ell);
  }
  return { font, g, size: sz, w: width(font, g, sz), rtl, pairs };
}

/* ---------- PDF writer ---------- */
const enc = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
const b64 = s => { const bin = atob(s), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
const hex4 = n => n.toString(16).padStart(4, "0");
const num = n => (Math.round(n * 1000) / 1000).toString();

/* the customer block: label + value rows from the member's own registration (functions/_lib/invoice-doc.js). A field the member did not
   give is left out together with its label, and the rows close up; the company and the address take a full row, the others two a row. */
export const CUSTOMER_ROWS = Object.freeze([["company", "اسم الشركة", "semi", true], ["address", "العنوان", "reg", true], ["cr", "رقم السجل التجاري", "reg", false],
  ["email", "البريد الإلكتروني", "reg", false], ["tel", "الهاتف", "reg", false]]);
const filled = v => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
export function customerBoxes(values) {
  const C = LAYOUT.customer, out = [];
  let row = 0, col = 0;
  for (const [name, label, font, full] of CUSTOMER_ROWS) {
    if (!filled(values && values[name])) continue;
    if (full && col) { row++; col = 0; }
    const right = full || !col ? C.right : C.mid, left = full || col ? C.left : C.split;
    out.push({ name, label: label + " :", font, right, left, top: C.top + row * C.step, size: C.size });
    if (full || col) { row++; col = 0; } else col = 1;
  }
  if ((col ? row + 1 : row) > C.rows) throw new Error("the customer block overflows");
  return out;
}

export function invoicePdf(values) {
  const all = { ...values, ...SELLER_VALUES };
  const used = {};      // font -> Map(gid -> code point) for the widths and the ToUnicode map
  const draws = [];
  const put = (text, font, size, x0, w, align, top, color) => {
    const v = layoutValue(text, font, size, w - 4);
    if (!v) return null;
    const m = used[v.font] || (used[v.font] = new Map());
    for (const [id, cp] of v.pairs) if (v.g.includes(id) && !m.has(id)) m.set(id, cp);
    const x = align === "r" ? x0 + w - 2 - v.w : align === "c" ? x0 + (w - v.w) / 2 : x0 + 2;
    draws.push({ ...v, x, y: PH - top, color: COLOR[color] || COLOR.text });
    return { ...v, x };
  };
  for (const b of LAYOUT.fields) put(all[b.name], b.font, b.size, b.x, b.w, b.align, b.top, b.color);
  for (const c of customerBoxes(values)) {
    const lab = put(c.label, "reg", c.size, c.right - 400, 402, "r", c.top, "text");
    put(all[c.name], c.font, c.size, c.left, lab.x - 4 - c.left, "r", c.top, "text");
  }
  const fontKeys = Object.keys(used);
  let content = `q ${num(PW)} 0 0 ${num(PH)} 0 0 cm /Bg Do Q\n`;
  for (const d of draws) content += `BT /F${fontKeys.indexOf(d.font)} ${num(d.size)} Tf ${d.color} rg ${num(d.x)} ${num(d.y)} Td <${d.g.map(hex4).join("")}> Tj ET\n`;

  const objs = [];      // [body as string or Uint8Array chunks]
  const add = parts => { objs.push(parts); return objs.length; };
  const stream = (dict, bytes) => [`<< ${dict} /Length ${bytes.length} >>\nstream\n`, bytes, "\nendstream"];
  const catalog = add(null), pages = add(null);
  const img = b64(BG.jpg);
  const bgId = add(stream(`/Type /XObject /Subtype /Image /Width ${BG.w} /Height ${BG.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, img));
  const fontIds = fontKeys.map((k, i) => {
    const F = FONTS[k], s = 1000 / F.upem, m = used[k];
    const ttf = b64(F.ttf);
    const file = add(stream(`/Length1 ${ttf.length}`, ttf));
    const desc = add([`<< /Type /FontDescriptor /FontName /${F.name} /Flags 32 /FontBBox [${F.bbox.map(v => Math.round(v * s)).join(" ")}] /ItalicAngle 0 /Ascent ${Math.round(F.ascent * s)} /Descent ${Math.round(F.descent * s)} /CapHeight ${Math.round(F.capHeight * s)} /StemV 80 /FontFile2 ${file} 0 R >>`]);
    const ids = [...m.keys()].sort((a, b) => a - b);
    const w = ids.map(id => `${id} [${Math.round((F.adv[id] || 0) * s)}]`).join(" ");
    const cid = add([`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${F.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${w}] >>`]);
    const u16 = cp => cp > 0xFFFF ? hex4(0xD800 + ((cp - 0x10000) >> 10)) + hex4(0xDC00 + ((cp - 0x10000) & 1023)) : hex4(cp);
    const bf = ids.map(id => `<${hex4(id)}> <${u16(m.get(id))}>`);
    let cm = "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
    for (let j = 0; j < bf.length; j += 100) { const part = bf.slice(j, j + 100); cm += `${part.length} beginbfchar\n${part.join("\n")}\nendbfchar\n`; }
    cm += "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
    const tu = add(stream("", enc(cm)));
    return add([`<< /Type /Font /Subtype /Type0 /BaseFont /${F.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`]);
  });
  const cBytes = enc(content);
  const contentId = add(stream("", cBytes));
  const fontRes = fontIds.map((id, i) => `/F${i} ${id} 0 R`).join(" ");
  const page = add([`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${num(PW)} ${num(PH)}] /Resources << /XObject << /Bg ${bgId} 0 R >> /Font << ${fontRes} >> >> /Contents ${contentId} 0 R >>`]);
  objs[pages - 1] = [`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`];
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pages} 0 R >>`];
  const info = add([`<< /Title (${String(values.no || "Invoice").replace(/[^A-Za-z0-9 -]/g, "")} - Invoice - Made in Oman Gate) /Author (${SELLER.name_en.replace(/[^A-Za-z0-9 .&-]/g, "")}) /Producer (madeinomangate.com) >>`]);

  const chunks = [enc("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n")]; let off = chunks[0].length; const xref = [];
  objs.forEach((parts, i) => {
    xref.push(off);
    for (const p of [`${i + 1} 0 obj\n`, ...parts, "\nendobj\n"]) { const b = typeof p === "string" ? enc(p) : p; chunks.push(b); off += b.length; }
  });
  let tail = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + xref.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
  tail += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${off}\n%%EOF\n`;
  chunks.push(enc(tail));
  const out = new Uint8Array(chunks.reduce((a, c) => a + c.length, 0)); let p = 0; for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}


export function toBase64(bytes) {
  let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
