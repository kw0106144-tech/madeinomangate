"""Placeholder artwork of Made in Oman Gate, drawn from data only (no photo of another platform, no flag or logo of another country):
the share picture, the hero and about posters, the call backdrop and one card per governorate (the outline of Oman from data/world.js,
Natural Earth, with the governorate's seat marked), in the site's green with the red band of the Omani flag at the edge. The official
logo is the owner's (img/logo-original.png, img/logo-site.png, 2026-11-28) and is never drawn here. Real photographs replaced them
(docs/PHOTO-CREDITS.md, 2026-11-28); a file listed there is never redrawn (real()).
Usage (repo root): python3 -I tools/make_om_images.py      (needs Pillow with raqm for the Arabic shaping; fonts in tools/assets)"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
F7, F5 = B + 'tools/assets/Cairo-700.ttf', B + 'tools/assets/Cairo-500.ttf'
RED, WHITE, GOLD = (210, 23, 42), (255, 255, 255), (240, 214, 160)

def font(p, n): return ImageFont.truetype(p, n, layout_engine=ImageFont.Layout.RAQM)
def ar(d, xy, t, f, fill, anchor='ra'): d.text(xy, t, font=f, fill=fill, anchor=anchor, direction='rtl', language='ar')
def en(d, xy, t, f, fill, anchor='la'): d.text(xy, t, font=f, fill=fill, anchor=anchor)

w = open(B + 'data/world.js', encoding='utf-8').read()
W = json.loads(w[w.index('['):w.rindex(']') + 1])
OM = next(c for c in W if c.get('id') == '512')['c']

def grad(size, top, bottom):
    im = Image.new('RGB', size, top); d = ImageDraw.Draw(im)
    for y in range(size[1]):
        k = y / max(1, size[1] - 1); d.line([(0, y), (size[0], y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3)))
    return im

def band(d, wband, h):
    """the red band of the Omani flag at the left edge, with a thin white line"""
    d.rectangle((0, 0, wband, h), fill=RED); d.rectangle((wband, 0, wband + max(3, wband // 10), h), fill=WHITE)

def draw_oman(im, box, fill, outline, glow=True, dots=()):
    x0, y0, x1, y1 = box
    lon0, lon1, lat0, lat1 = 51.80, 59.90, 16.55, 26.45
    sx = (x1 - x0) / (lon1 - lon0); sy = (y1 - y0) / (lat1 - lat0); s = min(sx, sy)
    ox = x0 + ((x1 - x0) - (lon1 - lon0) * s) / 2; oy = y0 + ((y1 - y0) - (lat1 - lat0) * s) / 2
    P = lambda lon, lat: (ox + (lon - lon0) * s, oy + (lat1 - lat) * s)
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for poly in OM:
        for ring in poly:
            d.polygon([P(a, b) for a, b in ring], fill=fill, outline=outline)
    if glow:
        g = lay.filter(ImageFilter.GaussianBlur(18)); im.paste(g, (0, 0), g)
    im.paste(lay, (0, 0), lay)
    d = ImageDraw.Draw(im)
    for lon, lat, r, col in dots:
        x, y = P(lon, lat); d.ellipse((x - r, y - r, x + r, y + r), fill=col, outline=WHITE, width=max(2, r // 3))
    return P

# the governorates' seats (fm.gov.om «Oman by region»; coordinates OpenStreetMap)
GOV = [("MCT", "مسقط", "Muscat", 58.405, 23.588), ("DHO", "ظفار", "Dhofar", 54.101, 17.017), ("MUS", "مسندم", "Musandam", 56.247, 26.184),
       ("BUR", "البريمي", "Al Buraimi", 55.790, 24.250), ("DAK", "الداخلية", "Ad Dakhiliyah", 57.531, 22.932),
       ("BTN", "شمال الباطنة", "North Al Batinah", 56.730, 24.342), ("BTS", "جنوب الباطنة", "South Al Batinah", 57.424, 23.391),
       ("SHS", "جنوب الشرقية", "South Ash Sharqiyah", 59.530, 22.569), ("SHN", "شمال الشرقية", "North Ash Sharqiyah", 58.533, 22.690),
       ("DHA", "الظاهرة", "Ad Dhahirah", 56.357, 23.103), ("WUS", "الوسطى", "Al Wusta", 56.470, 19.960)]
SEATS = [(58.405, 23.588), (56.730, 24.342), (54.101, 17.017), (57.634, 19.623), (59.530, 22.569)]   # Muscat, Sohar, Salalah, Duqm, Sur

def real(path):
    """True for a real photograph listed in docs/PHOTO-CREDITS.md (owner 2026-11-28): it is never redrawn or overwritten here"""
    try:
        return ('`img/%s`' % os.path.basename(path)) in open(B + 'docs/PHOTO-CREDITS.md', encoding='utf-8').read()
    except OSError:
        return False

def poster(path, size, title_ar, title_en, sub=None, jpg_q=84):
    if real(path):
        return  # a real photograph (docs/PHOTO-CREDITS.md)
    im = grad(size, (0, 92, 46), (2, 30, 16)); d = ImageDraw.Draw(im)
    for x in range(0, size[0], 48): d.line([(x, 0), (x, size[1])], fill=(8, 102, 54), width=1)
    for y in range(0, size[1], 48): d.line([(0, y), (size[0], y)], fill=(8, 102, 54), width=1)
    h = size[1]
    band(d, int(size[0] * .05), h)
    draw_oman(im, (int(size[0] * .08), int(h * .06), int(size[0] * .46), int(h * .94)), (22, 150, 82, 235), (240, 214, 160, 255),
              dots=[(lon, lat, max(5, h // 80), RED) for lon, lat in SEATS])
    d = ImageDraw.Draw(im)
    ar(d, (int(size[0] * .94), int(h * .30)), title_ar, font(F7, max(28, h // 11)), WHITE)
    en(d, (int(size[0] * .94), int(h * .48)), title_en, font(F7, max(20, h // 18)), GOLD, anchor='ra')
    if sub: ar(d, (int(size[0] * .94), int(h * .62)), sub, font(F5, max(16, h // 30)), (228, 240, 232))
    im.save(path, quality=jpg_q, optimize=True, progressive=True)

def governorate_cards():
    for code, a, e, lon, lat in GOV:
        if real(B + 'img/rg-%s.jpg' % code):
            continue  # a real photograph (docs/PHOTO-CREDITS.md)
        size = (1200, 675); im = grad(size, (0, 86, 43), (2, 28, 15)); d = ImageDraw.Draw(im)
        band(d, 56, size[1])
        draw_oman(im, (130, 30, 640, 645), (20, 140, 76, 230), (240, 214, 160, 255), dots=[(lon, lat, 16, RED)])
        d = ImageDraw.Draw(im)
        ar(d, (1140, 210), 'محافظة ' + a, font(F7, 64), WHITE)
        en(d, (1140, 330), e + ' Governorate', font(F7, 40), GOLD, anchor='ra')
        ar(d, (1140, 430), 'منصة صنع في عمان', font(F5, 32), (228, 240, 232))
        im.save(B + 'img/rg-%s.jpg' % code, quality=82, optimize=True, progressive=True)

if __name__ == '__main__':
    poster(B + 'img/og-cover.jpg', (1200, 630), 'منصة صنع في عمان', 'Made in Oman Gate', 'الصناعة والتوريدات والمشتريات والتصدير')
    poster(B + 'img/hero.jpg', (1600, 900), 'منصة صنع في عمان', 'Made in Oman Gate', 'المصانع العمانية محلياً وخليجياً وعالمياً')
    poster(B + 'img/hero-poster.jpg', (1600, 900), 'منصة صنع في عمان', 'Made in Oman Gate', 'المصانع العمانية محلياً وخليجياً وعالمياً')
    poster(B + 'img/about-poster.jpg', (1600, 900), 'عن منصة صنع في عمان', 'About Made in Oman Gate', 'تحت مظلة اتحاد الصناعات لدول مجلس التعاون الخليجي')
    poster(B + 'img/office-backdrop.jpg', (1600, 900), 'منصة صنع في عمان', 'Made in Oman Gate')
    governorate_cards()
    print('ok')
