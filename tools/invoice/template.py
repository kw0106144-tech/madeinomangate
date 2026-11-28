#!/usr/bin/env python3
"""The blank INVOICE page of Made in Oman Gate (A4, Arabic, right to left), on the Saudi platform's Arabic invoice template (2026-11-28),
adapted to Oman (owner 2026-11-28): «مفيش ضريبه», so a plain invoice («فاتورة»): no VAT line, no VAT number, no tax QR; and «بيانات
الفاتوره وده بيانات الحساب البنكي واخر في اخرها بيانات التواصل»: the invoice data, the bank account block, the contacts at the very end.

  - header: the platform's logo (img/logo-site.png), «منصة صنع في عمان» / Made in Oman Gate and its operator (tools/invoice/seller.json),
    the title «فاتورة»;
  - the invoice data: number, date, status; the customer block (heading only: the rows come from each member's registration); the line
    table (description, quantity, unit price, amount) and the totals (total = subtotal, in OMR);
  - the bank account block (labels here, the values are written as text by invoice-pdf.js);
  - the contacts at the foot of the page.
Drawn with Pillow (libraqm shapes the Arabic) at 200 dpi. render(seller) -> (PIL.Image, layout): the background, and where each value
goes. functions/_lib/invoice-pdf.js writes the invoice's own values and the seller's bank account (as searchable text) into the boxes of
`layout["fields"]`. Every box's `top` is the text BASELINE, in points from the top of the page. No signature and no stamp.
Preview:  python3 tools/invoice/template.py /tmp/blank-invoice.png
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(D))
FONT = {w: os.path.join(D, "fonts", "Cairo-%s.ttf" % w) for w in ("Regular", "SemiBold", "Bold")}
LOGO = os.path.join(ROOT, "img", "logo-site.png")          # the platform's official logo (owner 2026-11-28, the site header's)
DPI = 200
S = DPI / 72.0
PW, PH = 595.276, 841.89                                     # A4 in points
L, R = 40.0, 555.0
# the site's green (factory-profile.html --green / --green-deep / --green-soft)
BRAND, DEEP, SOFT, TXT, MUT, LINE, HEAD = "#00843D", "#005A2B", "#EEF9F2", "#1D1D1B", "#5A5A58", "#B9AEB1", "#F3E7EB"


def render(seller):
    im = Image.new("RGB", (round(PW * S), round(PH * S)), "white")
    d = ImageDraw.Draw(im)
    fonts = {}
    fields, texts = [], []

    def f(weight, size):
        k = (weight, size)
        if k not in fonts: fonts[k] = ImageFont.truetype(FONT[weight], round(size * S), layout_engine=ImageFont.Layout.RAQM)
        return fonts[k]

    def width(s, weight="Regular", size=10):
        return d.textlength(s, font=f(weight, size), direction="rtl" if is_ar(s) else "ltr") / S

    def text(x, base, s, weight="Regular", size=10, color=TXT, anchor="r"):
        """anchor r: x = the right end; l: the left end; m: the centre. Returns the text's left end in points."""
        texts.append(s)
        a = {"r": "rs", "l": "ls", "m": "ms"}[anchor]
        d.text((x * S, base * S), s, font=f(weight, size), fill=color, anchor=a, direction="rtl" if is_ar(s) else "ltr")
        w = width(s, weight, size)
        return x - w if anchor == "r" else x if anchor == "l" else x - w / 2

    def field(name, x0, x1, base, size=10, font="reg", align="r", color="text"):
        fields.append({"name": name, "x": round(x0, 2), "top": round(base, 2), "w": round(x1 - x0, 2), "size": size, "font": font, "align": align, "color": color})

    def labelled(xr, base, label, name, x0, size=10, font="reg", color="text", lw="Regular", lcolor=TXT):
        """«label :» right-aligned at xr, its value right-aligned just left of it (right to left), down to x0"""
        left = text(xr, base, label + " :", lw, size, lcolor)
        field(name, x0, left - 4, base, size, font, "r", color)

    def rect(x0, t0, x1, t1, fill=None, outline=None, w=0.6):
        d.rectangle([x0 * S, t0 * S, x1 * S, t1 * S], fill=fill, outline=outline, width=max(1, round(w * S)) if outline else 0)

    def hline(x0, x1, t, color=LINE, w=0.6):
        d.line([(x0 * S, t * S), (x1 * S, t * S)], fill=color, width=max(1, round(w * S)))

    def vline(x, t0, t1, color=LINE, w=0.6):
        d.line([(x * S, t0 * S), (x * S, t1 * S)], fill=color, width=max(1, round(w * S)))

    def heading(base, s):
        left = text(R, base, s, "Bold", 12.5, BRAND)
        hline(left, R, base + 5, BRAND, 0.9)

    # ---- header: the logo and the platform (right), «فاتورة» (left) ----
    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    lh = 70.0; lw = lh * logo.width / logo.height
    logo = logo.resize((round(lw * S), round(lh * S)), Image.LANCZOS)
    im.paste(logo, (round((R - lw) * S), round(30 * S)), logo)
    bx = R - lw - 12
    text(bx, 52, seller["brand_ar"], "Bold", 17, BRAND)
    text(bx, 68, seller["brand_en"], "SemiBold", 10, MUT)
    text(bx, 86, "المشغّل : " + seller["name_ar"], "Regular", 9.5)
    text(bx, 100, "Operator: " + seller["name_en"], "Regular", 8.5, MUT)
    text(L, 66, "فاتورة", "Bold", 30, BRAND, "l")
    text(L + 2, 86, "INVOICE", "SemiBold", 10, MUT, "l")
    rect(L, 112, R, 115, fill=BRAND)

    # ---- the invoice data ----
    rect(L, 126, R, 156, fill=SOFT)
    labelled(R - 10, 146, "رقم الفاتورة", "no", 345, 11, "semi", lw="SemiBold")
    labelled(325, 146, "التاريخ", "date", 205, 11, "semi", lw="SemiBold")
    labelled(185, 146, "الحالة", "status", L + 8, 11, "semi", lw="SemiBold")

    # ---- the customer: only the heading is printed here. Its rows (label + value) are written per invoice by invoice-pdf.js from the
    # member's own registration, and a field the member did not give is left out with its label (the rows close up) ----
    heading(186, "بيانات العميل")
    customer = {"top": 210.0, "step": 18.0, "size": 10.5, "right": R, "mid": 290.0, "split": 300.0, "left": L, "rows": 4}

    # ---- the line table (right to left): description | quantity | unit price | amount ----
    top, hh, rh = 296.0, 28.0, 64.0
    cols = [R, 255, 195, 120, L]
    heads = ["البيان", "الكمية", "سعر الوحدة", "المبلغ"]
    rect(L, top, R, top + hh, fill=BRAND)
    rect(L, top, R, top + hh + rh, outline=LINE, w=0.7)
    for x in cols[1:-1]: vline(x, top + hh, top + hh + rh, LINE, 0.7)
    for i, h in enumerate(heads):
        text((cols[i] + cols[i + 1]) / 2, top + 18.5, h, "Bold", 10, "white", "m")
    rt = top + hh
    field("package", cols[1] + 6, cols[0] - 6, rt + 21, 10.5, "semi", "r")
    field("description", cols[1] + 6, cols[0] - 6, rt + 38, 9, "reg", "r")
    field("period", cols[1] + 6, cols[0] - 6, rt + 54, 8, "reg", "r", "muted")
    for i, (name, font) in enumerate([("qty", "reg"), ("unit", "reg"), ("amount", "semi")]):
        field(name, cols[i + 2] + 4, cols[i + 1] - 4, rt + 37, 10.5, font, "c")

    # ---- the totals (left, under the amounts): total = subtotal, no tax ----
    tt = top + hh + rh
    tx = 255.0
    hline(L, tx, tt + 30, LINE, 0.6)
    text(tx, tt + 22, "المجموع الفرعي :", "Regular", 10.5)
    field("subtotal", L, tx - 90, tt + 22, 10.5, "semi", "l")
    rect(L, tt + 38, tx, tt + 64, fill=SOFT)
    text(tx - 6, tt + 56, "الإجمالي :", "Bold", 12, BRAND)
    field("total", L + 6, tx - 70, tt + 56, 12, "semi", "l", "brand")
    text(R, tt + 22, "جميع المبالغ بالريال العماني (OMR).", "Regular", 8.5, MUT)

    # ---- the bank account block ----
    bt = tt + 100
    heading(bt, "بيانات الحساب البنكي")
    rect(L, bt + 14, R, bt + 14 + 6 * 19 + 10, outline=LINE, w=0.7)
    colon = R - 92
    for i, (lab, name) in enumerate([("اسم الحساب", "b_name"), ("رقم الحساب", "b_account"), ("اسم البنك", "b_bank"), ("الآيبان", "b_iban"), ("السويفت", "b_swift"), ("الدولة", "b_country")]):
        t = bt + 34 + i * 19
        text(R - 10, t, lab, "SemiBold", 10)
        text(colon, t, ":", "SemiBold", 10, anchor="m")
        field(name, L + 10, colon - 6, t, 10.5, "semi" if name in ("b_name", "b_iban", "b_account", "b_swift") else "reg", "r")
    end = bt + 14 + 6 * 19 + 10

    # ---- the contacts, at the very end of the page ----
    hline(L, R, PH - 62, BRAND, 0.8)
    text(PW / 2, PH - 44, seller["address_ar"], "Regular", 8.5, TXT, "m")
    text(PW / 2, PH - 28, "Tel: " + seller["phone"] + "  |  Email: " + seller["email"] + "  |  " + seller["website"], "Regular", 9, TXT, "m")
    if width(seller["address_ar"], "Regular", 8.5) > R - L: raise SystemExit("the contact address is wider than the page")
    if end > PH - 80: raise SystemExit("the page overflows")
    return im, {"page": [PW, PH], "fields": fields, "customer": customer, "texts": texts}


def is_ar(s):
    return any("؀" <= c <= "ۿ" for c in s)


def load_seller():
    return json.load(open(os.path.join(D, "seller.json"), encoding="utf-8"))


if __name__ == "__main__":
    img, lay = render(load_seller())
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/blank-invoice.png"
    img.save(out)
    print("wrote", out, img.size, len(lay["fields"]), "boxes")
