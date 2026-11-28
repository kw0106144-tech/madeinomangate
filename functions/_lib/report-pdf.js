/* A text report as a PDF (A4, as many pages as it needs), written with the repository's own PDF code: the fonts of
   functions/_lib/invoice-assets.js (DejaVu Sans: Arabic and Latin) and the Arabic shaping / right-to-left order of
   functions/_lib/invoice-pdf.js. Used by Salem's daily report to the partner members (salem-daily.js).
   reportPdf({title, subtitle, blocks: [{h: "heading"} | {p: "paragraph"} | {li: "list line"} | {gap: true}]}) -> Uint8Array.
   Real text (searchable, copyable); a character the font does not have is left out; nothing is invented here: the caller's lines only. */
import { FONTS } from "./invoice-assets.js";
import { shapeArabic, visualRtl, toBase64 } from "./invoice-pdf.js";

const PW = 595.28, PH = 841.89, M = 42, TOP = 56, BOTTOM = 48, F = FONTS.ar;
const AR = /[؀-ۿ]/;
const GREEN = "0 0.353 0.169", INK = "0.122 0.161 0.216", MUTED = "0.42 0.447 0.502";
const enc = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
const b64 = s => { const bin = atob(s), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
const hex4 = n => n.toString(16).padStart(4, "0");
const num = n => (Math.round(n * 1000) / 1000).toString();

/* text the font can draw: Arabic-Indic digits as Western digits, bullets and emoji out */
export function drawable(s) {
  return Array.from(String(s == null ? "" : s).replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace(/[•·●▪]/g, "-").replace(/\s+/g, " ").trim())
    .filter(c => { const cp = c.codePointAt(0); return cp === 32 || F.cmap[cp] != null || (cp >= 0x0600 && cp <= 0x06FF); }).join("");
}
const cpsOf = (s, rtl) => (rtl ? visualRtl(shapeArabic(s)) : Array.from(s).map(c => c.codePointAt(0)));
const gid = cp => (F.cmap[cp] != null ? F.cmap[cp] : null);
const glyphsOf = cps => cps.map(gid).filter(g => g != null);
const widthOf = (g, size) => g.reduce((a, id) => a + (F.adv[id] || 0), 0) * size / F.upem;

/* one paragraph → lines that fit maxW (words kept whole; a word longer than a line is cut) */
function wrap(text, size, maxW) {
  const s = drawable(text); if (!s) return [];
  const rtl = AR.test(s), words = s.split(" "), out = [];
  let cur = "";
  const fits = t => widthOf(glyphsOf(cpsOf(t, rtl)), size) <= maxW;
  for (let w of words) {
    const t = cur ? cur + " " + w : w;
    if (fits(t)) { cur = t; continue; }
    if (cur) out.push(cur);
    while (!fits(w) && w.length > 1) { let k = w.length - 1; while (k > 1 && !fits(w.slice(0, k))) k--; out.push(w.slice(0, k)); w = w.slice(k); }
    cur = w;
  }
  if (cur) out.push(cur);
  return out.map(l => ({ text: l, rtl }));
}

export function reportPdf({ title, subtitle, blocks }) {
  const used = new Map(), pages = [];
  let ops = [], y = PH - TOP;
  const newPage = () => { if (ops.length) pages.push(ops); ops = []; y = PH - TOP; };
  const draw = (ln, size, color, indent = 0) => {
    const cps = cpsOf(ln.text, ln.rtl), g = [];
    for (const cp of cps) { const id = gid(cp); if (id == null) continue; g.push(id); if (!used.has(id)) used.set(id, cp); }
    const w = widthOf(g, size), x = ln.rtl ? PW - M - indent - w : M + indent;
    ops.push(`BT /F0 ${num(size)} Tf ${color} rg ${num(x)} ${num(y)} Td <${g.map(hex4).join("")}> Tj ET`);
  };
  const para = (text, size, color, lead, indent = 0, before = 0) => {
    const ls = wrap(text, size, PW - 2 * M - indent);
    if (!ls.length) return;
    if (y - before - lead < BOTTOM) newPage(); else y -= before;
    for (const ln of ls) { if (y - lead < BOTTOM) newPage(); y -= lead; draw(ln, size, color, indent); }
  };
  para(title || "Made in Oman Gate", 17, GREEN, 24);
  if (subtitle) para(subtitle, 10, MUTED, 15);
  ops.push(`${GREEN} RG 1.2 w ${num(M)} ${num(y - 8)} m ${num(PW - M)} ${num(y - 8)} l S`); y -= 14;
  for (const b of blocks || []) {
    if (b.h) para(b.h, 13, GREEN, 19, 0, 10);
    else if (b.li) para("- " + b.li, 10, INK, 15, 8, 2);
    else if (b.p) para(b.p, 10.5, INK, 16, 0, 4);
    else if (b.small) para(b.small, 8.5, MUTED, 13, 8, 0);
    else if (b.gap) y -= 8;
  }
  newPage();
  const total = pages.length;
  pages.forEach((p, i) => { const ln = { text: drawable(`madeinomangate.com · ${i + 1} / ${total}`), rtl: false }; const sv = y; y = 26; ops = p; draw(ln, 8, MUTED); y = sv; });

  /* ---------- the file ---------- */
  const objs = [], add = parts => { objs.push(parts); return objs.length; };
  const stream = (dict, bytes) => [`<< ${dict} /Length ${bytes.length} >>\nstream\n`, bytes, "\nendstream"];
  const catalog = add(null), pagesId = add(null), s = 1000 / F.upem;
  const ttf = b64(F.ttf), file = add(stream(`/Length1 ${ttf.length}`, ttf));
  const desc = add([`<< /Type /FontDescriptor /FontName /${F.name} /Flags 32 /FontBBox [${F.bbox.map(v => Math.round(v * s)).join(" ")}] /ItalicAngle 0 /Ascent ${Math.round(F.ascent * s)} /Descent ${Math.round(F.descent * s)} /CapHeight ${Math.round(F.capHeight * s)} /StemV 80 /FontFile2 ${file} 0 R >>`]);
  const ids = [...used.keys()].sort((a, b) => a - b);
  const cid = add([`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${F.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${ids.map(id => `${id} [${Math.round((F.adv[id] || 0) * s)}]`).join(" ")}] >>`]);
  const u16 = cp => cp > 0xFFFF ? hex4(0xD800 + ((cp - 0x10000) >> 10)) + hex4(0xDC00 + ((cp - 0x10000) & 1023)) : hex4(cp);
  const bf = ids.map(id => `<${hex4(id)}> <${u16(used.get(id))}>`);
  let cm = "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
  for (let j = 0; j < bf.length; j += 100) { const part = bf.slice(j, j + 100); cm += `${part.length} beginbfchar\n${part.join("\n")}\nendbfchar\n`; }
  cm += "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
  const tu = add(stream("", enc(cm)));
  const font = add([`<< /Type /Font /Subtype /Type0 /BaseFont /${F.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`]);
  const kids = pages.map(p => {
    const c = add(stream("", enc(p.join("\n") + "\n")));
    return add([`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${num(PW)} ${num(PH)}] /Resources << /Font << /F0 ${font} 0 R >> >> /Contents ${c} 0 R >>`]);
  });
  objs[pagesId - 1] = [`<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`];
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pagesId} 0 R >>`];
  const info = add([`<< /Title (${String(drawable(title)).replace(/[^\x20-\x7e]/g, "").replace(/[()\\]/g, "").trim() || "Made in Oman Gate report"}) /Producer (madeinomangate.com) >>`]);
  const chunks = [enc("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n")]; let off = chunks[0].length; const xref = [];
  objs.forEach((parts, i) => { xref.push(off); for (const p of [`${i + 1} 0 obj\n`, ...parts, "\nendobj\n"]) { const b = typeof p === "string" ? enc(p) : p; chunks.push(b); off += b.length; } });
  let tail = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + xref.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
  tail += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${off}\n%%EOF\n`;
  chunks.push(enc(tail));
  const out = new Uint8Array(chunks.reduce((a, c) => a + c.length, 0)); let p = 0; for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}
export { toBase64 };
