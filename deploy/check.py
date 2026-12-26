"""Checks a built folder before it is uploaded to Cloudflare Pages.
Refuses: too many files, a file over 25 MiB, a secret-looking value, an empty home page, a hand-typed or disagreeing count."""
import os, re, sys

out = sys.argv[1]
LIMIT_FILES, LIMIT_BYTES = 20000, 25 * 1024 * 1024
# sk- only where a token starts (not inside a word: a product page address such as …/high-risk-and-emergency-latex-… is no key)
SECRET = re.compile(rb'((?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{24,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|cfut_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)')
errors, n = [], 0
for d, _, fs in os.walk(out):
    for f in fs:
        p = os.path.join(d, f); n += 1
        size = os.path.getsize(p)
        if size > LIMIT_BYTES:
            errors.append('too big (%d MiB): %s' % (size // 1048576, os.path.relpath(p, out)))
        if f.endswith(('.html', '.js', '.json', '.txt', '.xml', '.css', '.webmanifest')):
            with open(p, 'rb') as fh:
                if SECRET.search(fh.read()):
                    errors.append('secret-looking value: ' + os.path.relpath(p, out))

# ---- counts (owner 2026-11-28): «every number on the home page and sub-pages is computed from the data and agrees across pages».
# site.py fills every count from the data files ({{N_<KEY>}}) and writes _counts.json; here every built page is read as a visitor
# sees it (a number animated by data-count / data-n is that number) and a number in front of a directory / product / tender /
# opportunity / RFQ / award / project / news word must be one of the computed counts of that kind, or an approved figure of
# COUNT_ALLOW (the owner's registered total, plan limits, a sourced fact about a zone or a programme). The same words with two
# different numbers on two pages is refused too.
import html as _html, json as _json
_COUNT_KIND = [  # (kind, the word after the number), first match wins
    ('rfq', r'طلبات? عروض? (?:ال)?أسعار|طلبات? عرض سعر|طلبات? سعر|طلباً'),
    ('tend', r'مناقصات|مناقصتان|مناقصة|فرصة(?! عمل| وظيف)|فرص(?! عمل| العمل| وظيف)'),
    ('award', r'ترسيات|ترسية'),
    ('proj', r'مشروعات|مشاريع|مشروعاً|مشروع(?! قانون)'),
    ('prod', r'منتجات|منتجاً|منتج'),
    ('news', r'أخبار|خبراً|خبر'),
    ('zones', r'منطقة صناعية وحرة|مناطق صناعية وحرة'),
    ('dir', r'منشآت|منشأة|مصانع|مصنعاً|مصنع|شركات|شركة'),
]
_COUNT_KEYS = {'dir': ('N_DIR', 'N_DIR_FLOOR', 'N_FAC', 'N_PUB'), 'prod': ('N_PROD', 'N_PROD_FLOOR', 'N_XPROD', 'N_MPROD'),
               'tend': ('N_TEND', 'N_TEND_FLOOR', 'N_ALL', 'N_OPEN'), 'rfq': ('N_RFQ', 'N_RFQ_FLOOR', 'N_RFQPUB', 'N_ALL', 'N_OPEN'),
               'award': ('N_AWARDS',), 'proj': ('N_PROJ',), 'news': ('N_NEWS',), 'zones': ('N_ZONES',)}
_CNUM = r'(?<![\w.,/:\-])([0-9٠-٩][0-9٠-٩,٬]*)(\s*ألف)?(\s*\+)?\s*'
_CRX = re.compile(_CNUM + '(' + '|'.join('(?:%s)' % w for _, w in _COUNT_KIND) + r')(?![\u0621-\u0652])((?:\s+(?![0-9\u0660-\u0669])[^\s<>|·،,.:;!؟?()«»"\'\[\]{}]+){0,3})')
_CKIND = [(k, re.compile('^(?:%s)' % w)) for k, w in _COUNT_KIND]
_ANIM = re.compile(r'(<(\w+)\b[^>]*?\bdata-(?:count|n)="([0-9,]+)"[^>]*>)[^<]*(</\2>)')

def _page_text(h):
    h = re.sub(r'<style\b[^>]*>.*?</style>', ' ', h, flags=re.S | re.I)
    h = _ANIM.sub(lambda m: m.group(1) + m.group(3) + m.group(4), h)   # the number the visitor sees once it has counted up
    h = re.sub(r'<[^>]+>', ' ', h)
    return re.sub(r'\s+', ' ', _html.unescape(h))

def check_counts(out, pages, allow, errors):
    """pages: [(relative path, Arabic page html)]; allow: [(page regex, text regex, why)]"""
    cp = os.path.join(out, '_counts.json')
    if not os.path.exists(cp):
        errors.append('counts: _counts.json is missing (site.py writes it: the counts were not computed)'); return
    C = _json.load(open(cp, encoding='utf-8'))
    ok = dict((k, set(C[x] for x in keys if isinstance(C.get(x), int))) for k, keys in _COUNT_KEYS.items())
    seen, used, found = {}, set(), 0
    for rel, h in pages:
        t = _page_text(h)
        for m in _CRX.finditer(t):
            num, thou, word = m.group(1), m.group(2), m.group(4)
            n = int(num.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')).replace(',', '').replace('٬', '') or 0) * (1000 if thou else 1)
            if n == 0 or (1990 <= n <= 2100 and not thou and ',' not in num):
                continue   # a placeholder the page's script fills, or a year
            kind = next(k for k, rx in _CKIND if rx.match(word))
            ctx = t[max(0, m.start() - 40):m.end()]
            found += 1
            hit = [i for i, (pg, rx, _) in enumerate(allow) if re.search(pg, rel) and re.search(rx, ctx)]
            if hit:
                used.update(hit); continue
            if n not in ok[kind]:
                errors.append('counts: %s shows «%s» — not a count computed from the data (%s: %s); compute it in site.py ({{N_…}}) or, for an '
                              'approved figure, add it to COUNT_ALLOW' % (rel, m.group(0).strip(), kind, ', '.join(str(x) for x in sorted(ok[kind])) or 'none'))
                continue
            label = re.sub(r'\s+', ' ', (word + m.group(5)).strip())
            seen.setdefault((kind, label), {}).setdefault(n, set()).add(rel)
    for (kind, label), vals in sorted(seen.items()):
        per = {}
        for v, ps in vals.items():
            for pg in ps: per.setdefault(pg, set()).add(v)
        if len(vals) > 1 and all(len(x) < 3 for x in per.values()):   # a label with 3+ numbers on one page is a table (per region, per sector)
            errors.append('counts: «%s» shows different numbers on different pages: %s' % (label, '; '.join('%s on %s' % (v, ', '.join(sorted(p)[:3])) for v, p in sorted(vals.items()))))
    for i, (pg, rx, why) in enumerate(allow):
        if i not in used:
            print('check: note: COUNT_ALLOW entry %r matches no page today (%s)' % (rx, why))
    print('check: counts: %d numbers next to count words, all computed or approved' % found if not [e for e in errors if e.startswith('counts:')] else 'check: counts: REFUSED')

# approved figures and words that are not platform counts (page regex, text regex, why); a stale entry is reported, never silently kept
COUNT_ALLOW = [
    (r'^(home|index|register)\.html$', r'(?:حتى |["«] *)\d+ منتج', 'plan limits of the plan cards (data/plan.js), not a count'),
    (r'^(cities|region)\.html$', r'(?:أكثر من|نحو|تستضيف أكثر من|عبر) [\d,]+(?: ألف)? (?:شركة|مصنع)', "a zone's or a governorate's own published figure, not a platform count"),
    (r'^company-[a-z0-9-]+\.html$', r'.', "a company's own figure in its profile (data/factories.js, data/oldfac.js: its description and products), not a platform count"),
]
check_counts(out, [(f, open(os.path.join(out, f), encoding='utf-8', errors='replace').read()) for f in sorted(os.listdir(out)) if f.endswith('.html')], COUNT_ALLOW, errors)
# ---- official contacts of the public-source directory companies (owner decision 2026-11-28): data/factories.js MIGFAC may carry
# official_tel (a switchboard / landline / toll-free number, never a mobile) and official_email (a generic company mailbox on the
# company's own website domain, never a person's address), each with the pages it comes from (sources). Anything else is refused.
_GEN = set("info sales contact contactus contact-us enquiry enquiries inquiry inquiries office export exports marketing procurement purchasing business bd trade orders order customerservice customer.service customercare cs support hello mail admin reception general oman muscat connect".split())
def _contact_rows(out):
    """data/factories.js MIGFAC and data/gccbranches.js MIGGCC («فروع المصانع الخليجية», gccbranches.part.py): the same rules"""
    rows = []
    for fn, var in (('factories.js', 'window.MIGFAC='), ('gccbranches.js', 'window.MIGGCC=')):
        p = os.path.join(out, 'data', fn)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf-8').read()
        rows += _json.loads(s[s.index(var) + len(var):s.rindex(';')])
    return rows
def check_contacts(out, errors):
    rows = _contact_rows(out)
    n = 0
    for f in rows:
        if not f:
            continue
        nm = f.get('name_en') or f.get('name_ar')
        t, e = f.get('official_tel') or '', (f.get('official_email') or '').lower()
        if (t or e) and not [u for u in (f.get('sources') or []) if str(u).startswith('http')]:
            errors.append('contacts: %s has official contacts without the pages they come from (sources)' % nm)
        if t:
            n += 1
            d = re.sub(r'\D', '', t)
            if not re.match(r'^(9682\d{7}|800\d{4,8})$', d):
                errors.append('contacts: %s official_tel %r is not an Oman landline (+968 2…), switchboard or toll-free number (mobiles never)' % (nm, t))
        if e:
            n += 1
            m = re.match(r'^([a-z0-9._-]+)@([a-z0-9.-]+\.[a-z]{2,})$', e)
            site = re.sub(r'^www\d*\.', '', re.sub(r'^[a-z]+://', '', (f.get('website') or '').lower())).split('/')[0]
            if not m or m.group(1) not in _GEN:
                errors.append('contacts: %s official_email %r is not a generic company mailbox' % (nm, e))
            elif not site or not (m.group(2) == site or m.group(2).endswith('.' + site) or site.endswith('.' + m.group(2))):
                errors.append("contacts: %s official_email %r is not on the company's own website domain (%s)" % (nm, e, site or 'none'))
    print('check: official contacts: %d values, all landline / generic company mailbox' % n if not [x for x in errors if x.startswith('contacts:')] else 'check: official contacts: REFUSED')
check_contacts(out, errors)
# ---- the official contacts of a project's parties (owner 2026-12-05): data/projects.js MIG.PROJECTS_REAL column 17 =
# [{role_ar, role_en, name_ar, name_en, official_tel, official_email, website, source_url, checked}], PAYING members only
# (tools/opps_split.mjs LOCK.pr; /api/opps gives it to a plan of basic or above). official_tel: an Oman landline (+968 2…), a toll-free
# 800 number or an official short service number (1111, 1919), never a mobile; official_email: a generic mailbox on the party's own
# website domain, never a person's; source_url: an https page of that website; checked: the day the values were read. The built
# (public) projects.js must carry none of them.
_PGEN = _GEN | set("care customer.care helpdesk supplier suppliers vendor vendors invest investors business.center".split())
def _proj_rows(path):
    if not os.path.exists(path): return []
    for l in open(path, encoding='utf-8'):
        if l.startswith('MIG.PROJECTS_REAL = '): return _json.JSONDecoder().raw_decode(l[len('MIG.PROJECTS_REAL = '):])[0]
    return []
def _host(u):
    return re.sub(r'^www\d*\.', '', re.sub(r'^[a-z]+://', '', (u or '').lower())).split('/')[0].split(':')[0]
def check_project_contacts(out, errors, src=None):
    src = src or os.environ.get('MIG_CHECK_PROJECTS_SRC') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'projects.js')   # (the tests point it at a fixture)
    n = 0
    for r in _proj_rows(src):
        cs = r[17] if len(r) > 17 else []
        if not isinstance(cs, list):
            errors.append('project contacts: %s column 17 must be a list' % r[0]); continue
        for c in cs:
            if not isinstance(c, dict):
                errors.append('project contacts: %s: a contact must be an object' % r[0]); continue
            nm = '%s %s' % (r[0], c.get('name_en') or c.get('name_ar'))
            site, u = _host(c.get('website')), c.get('source_url') or ''
            uh = _host(u)
            if not (c.get('name_ar') and c.get('name_en') and c.get('role_ar') and c.get('role_en')):
                errors.append('project contacts: %s needs name_ar / name_en / role_ar / role_en' % nm)
            if not re.match(r'^\d{4}-\d{2}-\d{2}$', c.get('checked') or ''):
                errors.append('project contacts: %s needs the day the values were read (checked)' % nm)
            if not u.startswith('https://') or not site or not (uh == site or uh.endswith('.' + site)):
                errors.append("project contacts: %s source_url must be an https page of the party's own website (%s)" % (nm, site or 'none'))
            t, e = str(c.get('official_tel') or ''), str(c.get('official_email') or '').lower()
            if not (t or e):
                errors.append('project contacts: %s has neither a number nor a mailbox' % nm)
            if t:
                n += 1
                if not re.match(r'^(9682\d{7}|800\d{4,8}|1\d{3})$', re.sub(r'\D', '', t)):
                    errors.append('project contacts: %s official_tel %r is not an Oman landline (+968 2…), toll-free or official short number (mobiles never)' % (nm, t))
            if e:
                n += 1
                m = re.match(r'^([a-z0-9._-]+)@([a-z0-9.-]+\.[a-z]{2,})$', e)
                if not m or m.group(1) not in _PGEN:
                    errors.append('project contacts: %s official_email %r is not a generic mailbox' % (nm, e))
                elif not (m.group(2) == site or m.group(2).endswith('.' + site) or site.endswith('.' + m.group(2))):
                    errors.append("project contacts: %s official_email %r is not on the party's own website domain (%s)" % (nm, e, site))
    for r in _proj_rows(os.path.join(out, 'data', 'projects.js')):
        if len(r) > 17 and r[17]:
            errors.append('project contacts: %s: the public data/projects.js still carries the members-only contacts (column 17)' % r[0])
    print('check: project contacts: %d values, paying members only' % n if not [x for x in errors if x.startswith('project contacts:')] else 'check: project contacts: REFUSED')
check_project_contacts(out, errors)
# ---- search engines (owner 2026-11-28: «تظهر في جوجل ونسق البيانات زي ما جوجل طالب»): every JSON-LD block parses and has a
# schema.org context, no rating / review is claimed, the sitemap lists each indexable page once at its clean address (never a
# redirecting .html address, a noindex page or a missing one), robots.txt names the sitemap, llms.txt exists.
def check_seo(out, errors):
    ld_rx = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)
    built = {}
    for f in sorted(os.listdir(out)):
        if not f.endswith('.html'): continue
        h = open(os.path.join(out, f), encoding='utf-8', errors='replace').read()
        built[f[:-5]] = h
        # the page's <title> inside <head> (2026-12-05: it stood after </head> on every page, so the English pages kept their
        # Arabic title: functions/_middleware.js enHead rewrites the head only)
        hd = h.find('</head>'); tt = h.find('<title>')
        if hd >= 0 and not (0 <= tt < hd): errors.append('seo: %s: the <title> is not inside <head>' % f)
        for blk in ld_rx.findall(h):
            try:
                j = _json.loads(blk)
            except ValueError as e:
                errors.append('seo: %s: JSON-LD does not parse (%s)' % (f, e)); continue
            if 'schema.org' not in str(j.get('@context', '')):
                errors.append('seo: %s: JSON-LD without the schema.org @context' % f)
            if re.search(r'"(aggregateRating|reviewRating|review)"|"@type": ?"(Review|AggregateRating)"', blk):
                errors.append('seo: %s: a rating or review in JSON-LD (none exists)' % f)
    sm = os.path.join(out, 'sitemap.xml')
    locs = re.findall(r'<loc>([^<]+)</loc>', open(sm, encoding='utf-8').read()) if os.path.exists(sm) else []
    if not locs: errors.append('seo: the sitemap is missing or empty')
    if len(locs) != len(set(locs)): errors.append('seo: the sitemap lists an address twice')
    for u in locs:
        k = re.sub(r'^https://www\.madeinomangate\.com/', '', u) or 'home'
        if k.endswith('.html') or '#' in u or '?' in u: errors.append('seo: sitemap address that redirects or carries a fragment: ' + u); continue
        h = built.get(k)
        if h is None: errors.append('seo: sitemap address without a page: ' + u); continue
        if re.search(r'<meta name="robots" content="noindex', h): errors.append('seo: noindex page in the sitemap: ' + u)
        c = re.search(r'<link rel="canonical" href="([^"]+)"', h)
        if not c or c.group(1) != u: errors.append('seo: %s: canonical %s is not its sitemap address' % (k, c.group(1) if c else 'missing'))
    rb = os.path.join(out, 'robots.txt')
    if not os.path.exists(rb) or 'Sitemap: https://www.madeinomangate.com/sitemap.xml' not in open(rb, encoding='utf-8').read(): errors.append('seo: robots.txt without the sitemap line')
    if not os.path.exists(os.path.join(out, 'llms.txt')): errors.append('seo: llms.txt is missing')
    print('check: seo: %d sitemap addresses, %d pages with JSON-LD' % (len(locs), sum(1 for h in built.values() if 'application/ld+json' in h)) if not [e for e in errors if e.startswith('seo:')] else 'check: seo: REFUSED')
check_seo(out, errors)
# ---- the platform's bank account (owner 2026-11-28): only on the invoice (a PDF made by the Functions, never a file here) and the
# payment page, which reads it from data/bank.js (generated by tools/invoice/build_assets.py). Any other page, data file, llms.txt or
# sitemap that carries the IBAN or the account number is refused.
def check_bank(out, errors):
    p = os.path.join(out, 'data', 'bank.js')
    if not os.path.exists(p):
        errors.append('bank: data/bank.js is missing (the payment page shows the account from it)'); return
    s = open(p, encoding='utf-8').read()
    vals = [v for v in re.findall(r'"(?:iban|account_no)": "([^"]+)"', s) if v]
    vals += [v.replace('-', '') for v in vals if '-' in v]
    hits = []
    for root, _, files in os.walk(out):
        for f in files:
            fp = os.path.join(root, f)
            if fp == p or not re.search(r'\.(html|js|json|txt|xml|css|md)$', f): continue
            t = open(fp, encoding='utf-8', errors='replace').read()
            if any(v in t for v in vals): hits.append(os.path.relpath(fp, out))
    if hits: errors.append('bank: the bank account is outside the payment page and the invoice: ' + ', '.join(sorted(hits)[:10]))
    print('check: bank account: only data/bank.js (the payment page)' if not hits else 'check: bank account: REFUSED')
check_bank(out, errors)
# ---- no leftover of the Qatar platform this one was copied from (owner 2026-11-28): no Qatar name, currency, bank, operator or domain
# in any page, data file, text file or the Functions' generated data. Only a list that names all six GCC states (or the platform's
# sister platforms) may say «قطر» / Qatar; such a line is recognised by the other five states' names next to it. The bank account of an
# old invoice the owner sent by mistake (not the platform's) is refused everywhere too.
_LEAK = re.compile(r'(?<![\u0621-\u064A])[وبلفك]?(?:قطر(?:ي|ية|يين|يون|يا|ياً)?|القطري(?:ة|ين|ون)?)(?![\u0621-\u064A])|Qatar|QATAR|\bQAR\b|\bQNB\b|Alethadi|المركز الاتحادي|madeinqatar|%D9%82%D8%B7%D8%B1|ORANGE INVESTMENT|0312062986650019|BMUSOMRXXXX', re.I)
_GCC_NAMES = [r'السعودية|Saudi', r'الكويت|Kuwait', r'البحرين|Bahrain', r'الإمارات|الامارات|\bUAE\b|Emirates']
_LEAK_SKIP = {'data/world.js'}   # the world map's country outlines name every country
_DICT_ALLOW = set(l.strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'leak-allow.txt'), encoding='utf-8') if l.strip() and not l.startswith('#'))
def _dict_key(ctx, mid):
    """the Arabic key of the dictionary entry ("key":"value") that holds ctx[mid]"""
    i = ctx.rfind('","', 0, mid); i = ctx.rfind('{"', 0, mid) if i < 0 else i
    seg = ctx[i + 3 if ctx[i:i + 3] == '","' else i + 2:]
    return seg.split('":"', 1)[0]
def _leak_ok(word, ctx, rel, mid=0):
    """a GCC list (three of the other GCC states named next to it) or the dictionary's own entry for the country name"""
    if not re.search(r'قطر|qatar', word, re.I) and word.lower() != 'madeinqatar': return False
    if rel.endswith('i18n-en.js'):
        return _dict_key(ctx, mid) in _DICT_ALLOW
    return sum(1 for rx in _GCC_NAMES if re.search(rx, ctx)) >= 3
# ---- the data items' own texts (owner 2026-11-28): a news item, award, tender, event, project or video that the daily update took from
# its source (it keeps its https source URL: tools/daily_media/merge.py) may name Qatar as a COUNTRY — a Gulf tender or award in Qatar,
# a national campaign held in Doha … — so the leftover check does not count a Qatar name inside such an item's text, wherever that text
# stands (the data file, the Functions' generated data, a page) and in the dictionary entry that translates it. Only the country name:
# Qatar's operator, bank, account, currency code and domain stay refused everywhere, inside data items too, and so does a Qatar name in
# the platform's own texts.
_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_NUMK = re.compile(r'[0-9٠-٩][0-9٠-٩,.:%/\-]*')
def _js_value(rel, prefix):
    try:
        for l in open(os.path.join(_ROOT, rel), encoding='utf-8').read().split('\n'):
            if l.startswith(prefix): return _json.loads(l[len(prefix):].rstrip().rstrip(';'))
    except (OSError, ValueError):
        pass
    return None
def _strings(x, out):
    if isinstance(x, str): out.append(x)
    elif isinstance(x, list):
        for y in x: _strings(y, out)
    elif isinstance(x, dict):
        for y in x.values(): _strings(y, out)
    return out
def _sourced_texts():
    """every text of every data item that has its https source (the repository's FULL data files, not the built teasers)"""
    https = lambda u: isinstance(u, str) and u.startswith('https://')
    items = []
    R = _js_value('data/real.js', 'window.REAL=') or {}
    items += [x for x in R.get('news') or [] if isinstance(x, dict) and https(x.get('url'))]
    for k in ('awards', 'tenders', 'tenders_intl'):
        # a row whose source is locked (tools/sources/sealing.py) keeps its `source_key` in its place: it is still a sourced item
        items += [x for x in R.get(k) or [] if isinstance(x, dict) and (https(x.get('source_url')) or 'source_key' in x)]
    items += [x for x in R.get('events') or [] if isinstance(x, dict) and (https(x.get('url')) or https(x.get('source_url')))]
    items += [p for p in _js_value('data/projects.js', 'MIG.PROJECTS_REAL = ') or [] if isinstance(p, list) and len(p) > 15]   # (its source is locked: tools/sources/sealing.py seal_projects)
    items += [v for v in _js_value('data/videos.js', 'window.MIGVIDS=') or [] if isinstance(v, dict) and https(v.get('url'))]
    texts = set(re.sub(r'\s+', ' ', t).strip() for t in _strings(items, []))
    return set(t for t in texts if t), set(_NUMK.sub('{n}', t) for t in texts if t)
_ITEM_TEXTS, _ITEM_KEYS = _sourced_texts()
_ITEM_BLOB = '\x00'.join(sorted(_ITEM_TEXTS))
_STOP = '"<>&\\\n\x00'
_DATA_FILE = re.compile(r'(^|/)(real|projects|videos|opps)\.js$|-index\.js$')   # the data files and the Functions' generated data
def _entry_key(t, pos):
    """the Arabic key of the dictionary entry ("key":"value") that holds t[pos]"""
    i, j = t.rfind('","', 0, pos), t.rfind('{"', 0, pos)
    k = max(i + 3 if i >= 0 else -1, j + 2 if j >= 0 else -1)
    e = t.find('":"', k) if k >= 0 else -1
    return t[k:e] if e >= 0 else None
def _in_item(t, start, end, rel):
    """True when the Qatar name t[start:end] stands inside a sourced data item's text (or the dictionary entry that translates it)"""
    if rel.endswith('i18n-en.js'):
        return _entry_key(t, start) in _ITEM_KEYS
    a, b = start, end
    while a > 0 and start - a < 80 and t[a - 1] not in _STOP: a -= 1
    while b < len(t) and b - end < 80 and t[b] not in _STOP: b += 1
    run = re.sub(r'\s+', ' ', t[a:b]).strip()
    if not run: return False
    if run in _ITEM_TEXTS and _DATA_FILE.search(rel.replace(os.sep, '/')): return True   # a whole field («قطر» / "Qatar": a Gulf item's country)
    return len(run) >= 12 and run in _ITEM_BLOB           # a stretch of a longer item text (a title, a summary, a cut summary)
def _qatar_name(w):
    return bool(re.search(r'قطر', w)) or (bool(re.search(r'qatar', w, re.I)) and w.lower() != 'madeinqatar')
def check_leaks(roots, errors):
    hits = []
    for base in roots:
        for d, _, fs in os.walk(base):
            for f in fs:
                if not re.search(r'\.(html|js|mjs|json|txt|xml|css|md|webmanifest)$', f): continue
                fp = os.path.join(d, f); rel = os.path.relpath(fp, base)
                if rel in _LEAK_SKIP: continue
                t = open(fp, encoding='utf-8', errors='replace').read()
                for m in _LEAK.finditer(t):
                    w = 1000 if not rel.endswith('i18n-en.js') else 400
                    lo = max(0, m.start() - w)
                    if _leak_ok(m.group(0), t[lo:m.end() + w], rel, m.start() - lo): continue
                    if _qatar_name(m.group(0)) and _in_item(t, m.start(), m.end(), rel): continue   # a sourced data item names the country
                    hits.append('%s: «%s»' % (rel, t[max(0, m.start() - 40):m.end() + 40].replace('\n', ' ')))
    if hits: errors.append('leak: a Qatar leftover (or the wrong bank account) is in the output:\n    ' + '\n    '.join(hits[:25]) + ('\n    … %d more' % (len(hits) - 25) if len(hits) > 25 else ''))
    print('check: Qatar leftovers: none' if not hits else 'check: Qatar leftovers: REFUSED (%d)' % len(hits))
check_leaks([out] + [x for x in sys.argv[2:] if os.path.isdir(x)], errors)
# ---- the source of a tender / award (owner khaled 2026-12-17 «شيل المصادر من الملفات»): never readable in this public repository's data;
# tools/daily_media/merge.py locks it into data/sources-vault.jsonl (tools/sources/sealing.py). RFQs keep theirs.
def check_sources(out, errors):
    sys.path.insert(0, os.path.join(_ROOT, 'tools', 'sources'))
    import sealing
    R = _js_value('data/real.js', 'window.REAL=') or {}
    hits = sealing.readable(R)
    T = _js_value('data/oldtend.js', 'window.MIGTEND=') or []
    hits += [('oldtend', r[0] if r else '', 'column 11') for r in T if isinstance(r, list) and len(r) > 11 and r[11]]
    if os.path.exists(os.path.join(out, 'data', 'sources-vault.jsonl')): errors.append('sources: data/sources-vault.jsonl is in the site (deploy/build.sh removes it)')
    if hits:
        errors.append('sources: a tender / award source is readable in the data (%d; lock it: python3 -I tools/sources/sealing.py .): %s'
                      % (len(hits), ' | '.join('%s %s %s' % h for h in hits[:10])))
    print('check: tender / award sources readable in the data: %d' % len(hits))
check_sources(out, errors)
if n > LIMIT_FILES:
    errors.append('too many files: %d' % n)
# no page address shows a file extension (khaled 2026-12-22, a standing rule): deploy/clean_urls.py cleaned the links of this build
_pg = {f[:-5] for f in os.listdir(out) if f.endswith('.html')}
_ext = re.compile(r'(?:href|action)=\\?["\'](?:https://(?:www\.)?madeinomangate\.com)?/?([a-z0-9-]+)\.html?(?=[#?"\'\\])')
for r, _, fs in os.walk(out):
    for f in fs:
        if f.endswith(('.html', '.js')):
            for m in _ext.finditer(open(os.path.join(r, f), encoding='utf-8', errors='replace').read()):
                if m.group(1) in _pg: errors.append('address with a file extension in %s: %s' % (f, m.group(0))); break
idx = os.path.join(out, 'index.html')
if not os.path.exists(idx) or os.path.getsize(idx) < 5000:
    errors.append('index.html is missing or empty')
if errors:
    print('check: REFUSED\n  ' + '\n  '.join(errors)); sys.exit(1)
print('check: OK, %d files' % n)
