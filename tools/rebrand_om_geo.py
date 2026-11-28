# Step 2 of the Oman conversion: the 8 Qatar municipality codes → the 11 governorates of the Sultanate of Oman in every hard-coded
# code map (run once after tools/rebrand_om.py). A map is recognised from its first Qatar code (DOH) to the entry of its last one (SHH)
# on one line; each entry is rewritten in the same shape (a name, an English name, [Arabic, English], [English, Arabic] or a Python
# tuple). The list: the 11 governorates (Royal Decree 6/2011; National Centre for Statistics and Information).
import os, re, sys, json
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
R = [("MCT", "مسقط", "Muscat"), ("DHO", "ظفار", "Dhofar"), ("MUS", "مسندم", "Musandam"), ("BUR", "البريمي", "Al Buraimi"),
     ("DAK", "الداخلية", "Ad Dakhiliyah"), ("BTN", "شمال الباطنة", "North Al Batinah"), ("BTS", "جنوب الباطنة", "South Al Batinah"),
     ("SHS", "جنوب الشرقية", "South Ash Sharqiyah"), ("SHN", "شمال الشرقية", "North Ash Sharqiyah"), ("DHA", "الظاهرة", "Ad Dhahirah"),
     ("WUS", "الوسطى", "Al Wusta")]
AR = re.compile(r'[؀-ۿ]')
STR = r'(?:"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')'
VAL = r'(?:%s|\[\s*%s\s*,\s*%s\s*\]|\(\s*%s\s*,\s*%s\s*\))' % (STR, STR, STR, STR, STR)
ENTRY = re.compile(r'(?P<q>["\']?)(?P<code>DOH|RAY|WAK|KHO|SHA|USL|DAA|SHH)(?P=q)(?P<sep>\s*:\s*)(?P<val>%s)' % VAL)

def shape(val):
    """'s' plain string (ar|en), or ('[', order) / ('(', order) for pairs"""
    strs = re.findall(STR, val)
    q = strs[0][0]
    if len(strs) == 1:
        return ('s', 'ar' if AR.search(strs[0]) else 'en', q)
    order = ['ar' if AR.search(x) else 'en' for x in strs]
    return (val.strip()[0], order, q)

def render(sh, ar, en):
    kind, how, q = sh
    lit = lambda t: q + t + q
    if kind == 's':
        return lit(ar if how == 'ar' else en)
    a, b = [lit(ar if o == 'ar' else en) for o in how]
    return ('[%s, %s]' if kind == '[' else '(%s, %s)') % (a, b)

def conv_line(line):
    ms = list(ENTRY.finditer(line))
    codes = [m.group('code') for m in ms]
    if 'DOH' not in codes or 'SHH' not in codes:
        return line
    i0 = codes.index('DOH'); i1 = len(codes) - 1 - codes[::-1].index('SHH')
    first, last = ms[i0], ms[i1]
    between = line[first.end():ms[i0 + 1].start()] if i1 > i0 else ', '
    q, sep = first.group('q'), first.group('sep')
    sh = shape(first.group('val'))
    new = between.join('%s%s%s%s%s' % (q, c, q, sep, render(sh, ar, en)) for c, ar, en in R)
    return line[:first.start()] + new + line[last.end():]

def conv_arrays(s):
    # ["DOH", "RAY", … "SHH"] / ("DOH", … "SHH") lists of codes only
    def rep(m):
        q = m.group(1)
        sepm = re.search(r'%sDOH%s(\s*,\s*)' % (q, q), m.group(0))
        return (q + (q + sepm.group(1) + q).join(c for c, _, _ in R) + q)
    return re.sub(r'(["\'])DOH\1(?:\s*,\s*\1(?:RAY|WAK|KHO|SHA|USL|DAA|SHH)\1)+', rep, s)

if __name__ == '__main__':
    files = sys.argv[1:]
    for f in files:
        p = B + f; s = open(p, encoding='utf-8').read()
        o = '\n'.join(conv_line(l) for l in s.split('\n'))
        o = conv_arrays(o)
        o = o.replace('DOH RAY WAK KHO SHA USL DAA SHH', ' '.join(c for c, _, _ in R)).replace('DOH|RAY|WAK|KHO|SHA|USL|DAA|SHH', '|'.join(c for c, _, _ in R))
        if o != s:
            open(p, 'w', encoding='utf-8').write(o); print('converted', f)
