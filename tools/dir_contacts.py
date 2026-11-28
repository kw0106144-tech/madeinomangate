"""Writes the DIRECTORY_CONTACTS list of functions/_lib/dir-contacts.js from data/factories.js (MIGFAC), so the two never disagree.
A row goes in only when its official_email is a generic company mailbox on the company's own website domain and official_email_src
is the https page of that site that shows the address (the same rules as officialEmail() in dir-contacts.js).
Usage (repo root): python3 -I tools/dir_contacts.py [--check]"""
import json, re, sys
P, J = 'data/factories.js', 'functions/_lib/dir-contacts.js'
GEN = set("info sales contact contactus contact-us enquiry enquiries inquiry inquiries office export exports marketing procurement purchasing business bd trade orders order customerservice customer.service customercare cs support hello mail admin reception general oman muscat".split())
FREE = re.compile(r'(^|\.)(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|mail|yandex|zoho|emirates\.net|omantel\.net)\.[a-z.]+$', re.I)


def dom(w):
    return re.sub(r'^www\d*\.', '', re.sub(r'^[a-z]+://', '', str(w or '').strip().lower())).split('/')[0].split('?')[0].split('#')[0].split(':')[0]


def ok(e, site, src):
    m = re.match(r'^([a-z0-9][a-z0-9._-]{0,40})@([a-z0-9.-]+\.[a-z0-9-]{1,63})$', e)
    if not m or m.group(1) not in GEN or FREE.search(m.group(2)) or not site:
        return False
    d = m.group(2)
    if not (d == site or d.endswith('.' + site) or site.endswith('.' + d)):
        return False
    return src.lower().startswith('https://') and (dom(src) == site or dom(src).endswith('.' + site))


s = open(P, encoding='utf-8').read()
rows = json.loads(s[s.index('window.MIGFAC=') + len('window.MIGFAC='):s.rindex(';')])
out, seen = [], set()
for f in rows:
    if not f or not f.get('official_email'):
        continue
    e, site, src = f['official_email'].strip().lower(), dom(f.get('website')), f.get('official_email_src') or ''
    if e in seen or not ok(e, site, src):
        continue
    seen.add(e)
    out.append({'name': f['name_en'], 'name_ar': f['name_ar'], 'email': e, 'website': site, 'source_url': src, 'sector': f.get('sector_ar', ''),
                'products': ', '.join(f.get('main_products_ar') or []), 'governorate': f.get('region_code', '')})
body = 'export const DIRECTORY_CONTACTS = Object.freeze([\n' + ',\n'.join('  ' + json.dumps(x, ensure_ascii=False) for x in out) + '\n]);'
j = open(J, encoding='utf-8').read()
new = re.sub(r'export const DIRECTORY_CONTACTS = Object\.freeze\(\[.*?\]\);', lambda m: body, j, count=1, flags=re.S)
if '--check' in sys.argv:
    print('dir-contacts: %d entries, %s' % (len(out), 'current' if new == j else 'STALE: run python3 -I tools/dir_contacts.py'))
    sys.exit(0 if new == j else 1)
open(J, 'w', encoding='utf-8').write(new)
print('dir-contacts: %d entries written' % len(out))
