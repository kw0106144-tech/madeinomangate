#!/usr/bin/env python3
"""Builds functions/_lib/invoice-assets.js, everything the server needs to write a customer's INVOICE («فاتورة», no VAT: Oman) as a PDF:
  - BG: the blank invoice page (tools/invoice/template.py: Arabic, right to left) as a 200 dpi JPEG;
  - LAYOUT: where each value goes (baselines in points) and the page's printed labels (for the tests);
  - SELLER: the issuer of tools/invoice/seller.json (the platform, its operator, the bank account drawn as text, the contacts);
  - FONTS: subsets of Cairo Regular / SemiBold (SIL Open Font License: tools/invoice/fonts/OFL.txt), Latin + Arabic with the Arabic
    presentation forms, their cmap (code point -> glyph id) and advance widths;
  - FONTS.ar: DejaVu Sans (free licence) for Salem's daily report PDF (functions/_lib/report-pdf.js), not used by the invoice;
  - AR_FORMS: Arabic contextual forms and lam-alef ligatures, from Unicode's own decompositions.
It also writes data/bank.js, the payment page's copy of the same bank account (window.MIGBANK, ES5), so the invoice, the payment page
and the server (functions/_lib/bank.js reads SELLER) can never disagree.
Run from the repository root:  python3 tools/invoice/build_assets.py   (needs Pillow with libraqm, fontTools and DejaVu Sans: $DEJAVU)
"""
import base64, io, json, os, sys, unicodedata
from fontTools import subset
from fontTools.ttLib import TTFont

D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(D))
OUT = os.path.join(ROOT, "functions", "_lib", "invoice-assets.js")
BANK_JS = os.path.join(ROOT, "data", "bank.js")
DEJAVU = os.environ.get("DEJAVU", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
sys.path.insert(0, D)
import template  # noqa: E402

CHARS = (list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026]
         + [0x060C, 0x061B, 0x061F, 0x0640, 0x066A, 0x066B, 0x066C] + list(range(0x0621, 0x064B)) + list(range(0x0660, 0x066A))
         + list(range(0xFE70, 0xFEFD)) + list(range(0xFB50, 0xFC00)))
REPORT = (list(range(0x20, 0x7F)) + [0x060C, 0x061B, 0x061F, 0x0640, 0x066A, 0x066B, 0x066C] + list(range(0x0621, 0x064B))
          + list(range(0x0660, 0x066A)) + list(range(0xFE70, 0xFEFD)) + list(range(0xFB50, 0xFC00)) + [0x2013, 0x2014, 0x2026, 0x00AB, 0x00BB, 0x00B7, 0x2019])


def font(path, unicodes):
    t = TTFont(path)
    have = t.getBestCmap()
    opts = subset.Options(); opts.hinting = False; opts.desubroutinize = True; opts.layout_features = []
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6]; opts.notdef_outline = True; opts.drop_tables += ["GSUB", "GPOS", "GDEF", "kern", "DSIG"]
    s = subset.Subsetter(opts); s.populate(unicodes=[u for u in unicodes if u in have]); s.subset(t)
    t.recalcTimestamp = False          # the same fonts give the same file (no "modified" time stamp)
    b = io.BytesIO(); t.save(b); data = b.getvalue()
    t = TTFont(io.BytesIO(data))
    order = {g: i for i, g in enumerate(t.getGlyphOrder())}
    best = t.getBestCmap()
    cmap = {str(cp): order[g] for cp, g in best.items()}
    # A presentation form the font does not map (Cairo maps no isolated forms) is drawn with the letter's own glyph: an isolated
    # form IS the nominal letter. Only <isolated> forms: a missing initial / medial / final form would silently draw the wrong shape.
    for cp in unicodes:
        dec = unicodedata.decomposition(chr(cp)).split()
        if str(cp) in cmap or len(dec) != 2 or dec[0] != "<isolated>": continue
        base = int(dec[1], 16)
        if base in best: cmap[str(cp)] = order[best[base]]
    hm = t["hmtx"].metrics
    adv = [hm[g][0] for g in t.getGlyphOrder()]
    head, hhea, os2 = t["head"], t["hhea"], t["OS/2"]
    name = t["name"].getDebugName(6) or "Font"
    return {"name": name.replace(" ", ""), "upem": head.unitsPerEm, "ascent": hhea.ascent, "descent": hhea.descent,
            "capHeight": getattr(os2, "sCapHeight", 0) or hhea.ascent, "bbox": [head.xMin, head.yMin, head.xMax, head.yMax],
            "cmap": cmap, "adv": adv, "ttf": base64.b64encode(data).decode()}


def ar_forms():
    forms, lig = {}, {}
    kinds = {"<isolated>": 0, "<final>": 1, "<initial>": 2, "<medial>": 3}
    for cp in list(range(0xFB50, 0xFE00)) + list(range(0xFE70, 0xFEFF)):
        dec = unicodedata.decomposition(chr(cp)).split()
        if not dec or dec[0] not in kinds: continue
        base = [int(x, 16) for x in dec[1:]]
        if len(base) == 1:
            forms.setdefault(str(base[0]), [0, 0, 0, 0])[kinds[dec[0]]] = cp
        elif len(base) == 2 and base[0] == 0x0644 and base[1] in (0x0622, 0x0623, 0x0625, 0x0627) and kinds[dec[0]] < 2:
            lig.setdefault(str(base[1]), [0, 0])[kinds[dec[0]]] = cp
    return {"forms": forms, "lamAlef": lig}


def main():
    seller = template.load_seller()
    im, layout = template.render(seller)
    b = io.BytesIO(); im.save(b, "JPEG", quality=88, optimize=True, dpi=(template.DPI, template.DPI)); jpg = b.getvalue()
    fonts = {
        "reg": font(os.path.join(D, "fonts", "Cairo-Regular.ttf"), CHARS),
        "semi": font(os.path.join(D, "fonts", "Cairo-SemiBold.ttf"), CHARS),
        "ar": font(DEJAVU, REPORT),
    }
    keep = ("brand_ar", "brand_en", "name_ar", "name_en", "bank", "address_ar", "phone", "email", "website", "vat_bp", "currency_ar", "currency")
    js = ("/* GENERATED by tools/invoice/build_assets.py from tools/invoice/seller.json and template.py: do not edit by hand. The blank Oman\n"
          "   INVOICE page, the value boxes, the issuer and the fonts (Cairo, SIL Open Font License: tools/invoice/fonts/OFL.txt) used by\n"
          "   functions/_lib/invoice-pdf.js; FONTS.ar (DejaVu Sans, free licence) is the font of functions/_lib/report-pdf.js. */\n"
          "export const BG = " + json.dumps({"w": im.width, "h": im.height, "jpg": base64.b64encode(jpg).decode()}) + ";\n"
          "export const LAYOUT = " + json.dumps(layout, ensure_ascii=False, separators=(",", ":")) + ";\n"
          "export const SELLER = Object.freeze(" + json.dumps({k: seller[k] for k in keep}, ensure_ascii=False, separators=(",", ":")) + ");\n"
          "export const FONTS = " + json.dumps(fonts, separators=(",", ":")) + ";\n"
          "export const AR_FORMS = " + json.dumps(ar_forms(), separators=(",", ":")) + ";\n")
    open(OUT, "w", encoding="utf-8").write(js)
    b = seller["bank"]
    mig = {"account_name": b["account_name"], "account_no": b["account_no"], "bank": b["bank"], "bank_ar": b["bank_ar"], "iban": b["iban"], "swift": b.get("swift", ""),
           "country": b["country"], "country_ar": b["country_ar"], "currency": seller["currency"]}
    open(BANK_JS, "w", encoding="utf-8").write(
        "/* GENERATED by tools/invoice/build_assets.py from tools/invoice/seller.json: do not edit by hand. The platform's bank account for\n"
        "   subscription payments, shown ONLY on the payment page (pay.html; the invoice PDF carries the same values). ES5. */\n"
        "window.MIGBANK = " + json.dumps(mig, ensure_ascii=False, indent=2) + ";\n")
    print("wrote", os.path.relpath(OUT, ROOT), "%.0f KB" % (len(js.encode()) / 1024), "bg", im.size, "%.0f KB" % (len(jpg) / 1024),
          {k: len(v["adv"]) for k, v in fonts.items()})


if __name__ == "__main__":
    main()
