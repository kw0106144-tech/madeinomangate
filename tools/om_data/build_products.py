# -*- coding: utf-8 -*-
"""Builds data/oldprod.js (the market's product rows, MIGOLDP) from tools/om_data/products-public.tsv (owner 2026-12-04: «حط يا بيه
واعمل بحث» — research and add real products).

products-public.tsv, one product per line, tab-separated, UTF-8:
  slug       the maker's row in data/factories.js (MIGFAC slug): every product belongs to a company of the directory
  cat        the market department: food build plastic elec glass metal petro med furn cosm other
  name_en    the product as the maker names it on its own public page
  name_ar    its faithful Arabic translation
  src        the maker's own public page that shows the product (each row was opened when it was researched, 2026-12-04)
  desc_en    optional: a fact from that page (size, grade, use), nothing added
  desc_ar    its Arabic
No price, rating, stock, photo or contact is kept: none is shown. The rows are public-source data (the maker is not a registered
member), labelled in the market as the directory's public-source rows are: «بيانات من مصادر عامة – غير مسجّل في المنصة».

Writes:
  data/oldprod.js   MIGOLDP  [name_ar, description_ar, cat, -1, 0, source url, {en, d_en, x: maker slug}]   (-1 = no photo of its own;
                             the url is unique: a second product of the same page gets #<its name>), MIGP2F all "" (no member)
  tools/om_data/products-en.json   Arabic → English of the names and descriptions (merged into data/i18n-en.js by tools/i18n_add.py)
Usage (repo root): python3 -I tools/om_data/build_products.py && python3 -I tools/i18n_add.py tools/om_data/products-en.json"""
import json, os, re, sys, urllib.parse

B = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
TSV, OUT, EN_OUT = B + 'tools/om_data/products-public.tsv', B + 'data/oldprod.js', B + 'tools/om_data/products-en.json'
CATS = {'food', 'build', 'plastic', 'elec', 'glass', 'metal', 'petro', 'med', 'furn', 'cosm', 'other'}
AR = re.compile(r'[؀-ۿ]')
CONTACT = re.compile(r'@|\+?\d[\d\s\-]{7,}\d|wa\.me|whatsapp', re.I)

def js(name):
    s = open(B + 'data/' + name, encoding='utf-8').read(); k = 'window.MIGFAC='
    return json.JSONDecoder().raw_decode(s[s.index(k) + len(k):])[0]
FAC = dict((f['slug'], f) for f in js('factories.js') if f and f.get('slug'))
host = lambda u: re.sub(r'^www\.', '', urllib.parse.urlsplit(u if '//' in u else 'https://' + u).hostname or '')

rows, en, seen, errors = [], {}, {}, []
for n, line in enumerate(open(TSV, encoding='utf-8'), 1):
    line = line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    f = (line.split('\t') + [''] * 7)[:7]
    slug, cat, name_en, name_ar, src, d_en, d_ar = [x.strip() for x in f]
    where = 'line %d (%s)' % (n, name_en)
    co = FAC.get(slug)
    if not co: errors.append(where + ': no company %r in data/factories.js' % slug); continue
    if cat not in CATS: errors.append(where + ': department %r' % cat)
    if not (name_ar and AR.search(name_ar)) or not name_en or AR.search(name_en): errors.append(where + ': the Arabic and English names')
    if not src.startswith('https://'): errors.append(where + ': source must be an https page')
    if co.get('website') and host(src) != host(co['website']) and not host(src).endswith('.' + host(co['website'])):
        errors.append(where + ': the source %s is not on the company\'s own site %s' % (host(src), co['website']))
    if bool(d_en) != bool(d_ar): errors.append(where + ': a description needs both languages')
    for t in (name_ar, name_en, d_ar, d_en):
        if CONTACT.search(t): errors.append(where + ': a contact-like text: ' + t)
    key = (slug, name_ar)
    if key in seen: errors.append(where + ': listed twice'); continue
    seen[key] = 1
    c_ar, c_en = co['name_ar'], co.get('name_en') or co['name_ar']
    desc_ar = (d_ar + ' ' if d_ar else '') + 'من منتجات %s كما وردت في الموقع الرسمي للشركة.' % c_ar
    desc_en = (d_en + ' ' if d_en else '') + 'A product of %s, as listed on the company\'s official website.' % c_en
    rows.append([name_ar, desc_ar, cat, -1, 0, src, {'en': name_en, 'd_en': desc_en, 'x': slug}])
    en[name_ar] = name_en; en[desc_ar] = desc_en
    if d_ar: en[d_ar] = d_en
if errors:
    sys.exit('products-public.tsv:\n  ' + '\n  '.join(errors))
# the source url is the row's address (the owner's edits and the admin list find a product by it): unique per row
used = {}
for r in rows:
    u = r[5]
    if u in used:
        frag = re.sub(r'[^a-z0-9]+', '-', r[6]['en'].lower()).strip('-')[:60]
        u = u + '#' + frag
        while u in used: u += '-2'
    used[u] = 1; r[5] = u
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w', encoding='utf-8').write(
    '/* The market\'s products (tools/om_data/build_products.py from tools/om_data/products-public.tsv, researched 2026-12-04): real products\n'
    '   of companies in the directory (data/factories.js), each as its maker lists it on its own public page (the url). Public-source data:\n'
    '   the makers are not registered members. [name_ar, description_ar, cat, photo sheet (-1 = none), cell, source url, {en, d_en, x: slug}].\n'
    '   Products that members publish will be added beside them. No prices, ratings, stock or contacts. */\n'
    'window.MIGOLDP=' + J(rows) + ';\n'
    'window.MIGOLDP_TO={};\n'
    'window.MIGOLDP_URLMAP={};\n'
    '/* factory page of each product, same order as MIGOLDP: the old URL of a member company (data/oldfac.js field 7); "" = a public-source row,\n'
    '   whose maker is MIGOLDP[i][6].x (data/factories.js slug) */\n'
    'window.MIGP2F=' + J([''] * len(rows)) + ';\n')
json.dump(en, open(EN_OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
open(EN_OUT, 'a', encoding='utf-8').write('\n')
print('products:', len(rows), 'from', len(set(r[6]['x'] for r in rows)), 'companies,', len(set(host(r[5]) for r in rows)), 'source sites;',
      ', '.join('%s %d' % (c, sum(1 for r in rows if r[2] == c)) for c in sorted(CATS) if any(r[2] == c for r in rows)))
