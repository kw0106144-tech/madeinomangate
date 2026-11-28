# Step 3 of the Oman conversion: the browser's English dictionary (data/i18n-en.js).
#   1. every key and value goes through the same identity replacements as the sources (tools/rebrand_om.py), so a converted
#      Arabic text keeps its English;
#   2. the entries about Qatar itself (its places, bodies, companies, laws) are dropped; the rest stays;
#   3. the Oman pairs (zones, factories, tenders, news …, and hand-written pairs) are added without overriding.
# Usage (repo root): python3 -I tools/rebrand_om_i18n.py [pairs.json …]
import json, os, re, sys, glob
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
sys.path.insert(0, B + 'tools')
import rebrand_om as RQ
P = B + 'data/i18n-en.js'
head, rest = open(P, encoding='utf-8').read().split('\n', 1)
pre = 'window.I18N_EN='
D = json.loads(rest[len(pre):].rstrip().rstrip(';'))
n0 = len(D)
conv = lambda t: RQ.convert(t, 'data/x.js')
N = {}
for k, v in D.items():
    k2, v2 = conv(k), conv(v)
    if k2 not in N: N[k2] = v2
# drop only the entries about Qatar itself (its places, bodies, companies, laws): every other entry stays, because many keys are
# texts that the pages' scripts build at run time («يُغلق بعد {n} يوم») and are not found in any source file as they are
QA_ONLY = re.compile(r'رأس لفان|راس لفان|مسيعيد|دخان|«مناطق»|ميناء حمد|أشغال|كهرماء|\bقنا\b|لوسيل|بوفنطاس|أم الحول|الريان|الوكرة|الخور|الضعاين|الشحانية|أم صلال|'
                     r'الدوحة|قطر|جلوبل بيزنس|الهتمي|حمد الطبية|مناقصات»|Ras Laffan|Mesaieed|Dukhan|Manateq|Hamad|Ashghal|Kahramaa|QNA|Monaqasat|Lusail|Bufontas|'
                     r'Umm Alhoul|Rayyan|Wakrah|Al Khor|Daayen|Shahaniya|Umm Salal|Shamal|Doha|Qatar|QAFCO|QAPCO|Ooredoo|Woqod|QatarEnergy|Hitmi|Alethadi|Ittihadi', re.I)
K = {}
for k, v in N.items():
    if k in ('قطر', 'دولة قطر', 'سوق قطر'): K[k] = {'قطر': 'Qatar', 'دولة قطر': 'the State of Qatar', 'سوق قطر': 'Qatar Market'}[k]; continue
    if QA_ONLY.search(k) or QA_ONLY.search(v): continue
    K[k] = v
added = 0
AR = re.compile(r'[؀-ۿ]'); NUM = re.compile(r'[0-9٠-٩][0-9٠-٩,.:%/\-]*')
for f in sys.argv[1:]:
    for ar, en in json.load(open(f, encoding='utf-8')).items():
        ar, en = re.sub(r'\s+', ' ', ar or '').strip(), re.sub(r'\s+', ' ', en or '').strip()
        if not ar or not en or not AR.search(ar) or AR.search(en): continue
        na, ne = NUM.findall(ar), NUM.findall(en)
        k, v = (NUM.sub('{n}', ar), NUM.sub('{n}', en)) if na and na == ne else ((NUM.sub('{n}', ar), en) if na else (ar, en))
        if k not in K: K[k] = v; added += 1
open(P, 'w', encoding='utf-8').write('/* Arabic → English dictionary for the English version (numbers as {n}). Made in Oman Gate. */\n' + pre + json.dumps(K, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('dictionary: %d Qatar entries → %d converted → %d kept (in use) + %d Oman pairs = %d' % (n0, len(N), len(K) - added, added, len(K)))
