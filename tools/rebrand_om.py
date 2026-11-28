# One-time conversion of the Made in Qatar Gate code base into Made in Oman Gate «منصة صنع في عمان» (run once on a fresh copy of
# madeinqatargate; the history of this repository is the Qatar one, and the UAE one before it, up to the commit before the conversion).
# Owner decisions 2026-11-28: «زي صنع في الإمارات / قطر بنفس كل حاجه» (the same platform). There is no old Oman site: no old URL is
# redirected (the Qatar legacy list and deploy/old_urls.py are removed).
#   1. identity replacements in every source file: domain www.madeinomangate.com, the operator «منصة الاتحاد الرقمية» /
#      Federation Digital Platform, the address, phones and e-mail the owner gave (docs/IDENTITY-APPROVED.md), the currency OMR (no VAT:
#      owner 2026-11-28), time UTC+4 (Asia/Muscat), the 11 governorates, the colours (green with the logo's red accent), the two
#      assistants «ريم» Reem and «سالم» Salem (working names, pending the owner's approval; visible names stay tokens the build fills
#      from config/assistants.mjs, so the names live in one place);
#   2. the few existing mentions of Oman (as a neighbouring GCC state) become Qatar, so a list of the six GCC states stays complete;
#   3. files and folders renamed: maryam → reem, jassim → salem.
# Data files, pictures, the legal centre, the plan prices and the governorates' content are written separately (Oman data from public
# sources only; tools/rebrand_om_geo.py for the governorate code maps).
import os, re, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'

OP_AR, OP_EN = 'منصة الاتحاد الرقمية', 'Federation Digital Platform'
ADDR_AR = 'مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية، مسقط، سلطنة عُمان'
ADDR_EN = 'Dubai International Hypermarket Building, 2nd Floor, Office 24, Al Hail South, Muscat, Sultanate of Oman'
STREET_AR = 'مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية'
PHONE_SHOW, PHONE_E164 = '+968 9740 0082', '+96897400082'

# the existing mentions of Oman (a neighbouring GCC state in the Qatar sources) are parked first and become Qatar at the end
PARK = [('madeinomangate.com', '@@P_QADOM@@'), ('عُمان', '@@P_QA_AR@@'), ('"عمان"', '"@@P_QA_AR2@@"'), ('Omani', '@@P_QAI_EN@@'),
        ('Oman', '@@P_QA_EN@@'), ('مسقط', '@@P_DOHA_AR@@'), ('Muscat', '@@P_DOHA_EN@@'),
        ('"om"', '"@@P_qa@@"'), ("'om'", "'@@P_qa@@'"), (' om:', ' @@P_qa@@:'), ('{om:', '{@@P_qa@@:'), ('"OM"', '"@@P_QA@@"')]
UNPARK = [('@@P_QADOM@@', 'madeinqatar.qa'), ('@@P_QA_AR@@', 'قطر'), ('@@P_QA_AR2@@', 'قطر'), ('@@P_QAI_EN@@', 'Qatari'), ('@@P_QA_EN@@', 'Qatar'),
          ('@@P_qa_en@@', 'qatar'), ('@@P_DOHA_AR@@', 'الدوحة'), ('@@P_DOHA_EN@@', 'Doha'), ('@@P_qa@@', 'qa'), ('@@P_QA@@', 'QA')]

PAIRS = [
 # ---- domain, contacts
 ('https://madeinqatargate.pages.dev', 'https://madeinomangate.pages.dev'), ('info@madeinqatar.qa', 'info@madeinomangate.com'),
 ('no-reply@madeinqatar.qa', 'no-reply@madeinomangate.com'),
 ('https:\\/\\/madeinqatar\\.qa', 'https:\\/\\/www\\.madeinomangate\\.com'), ('https://madeinqatar\\.qa', 'https://www\\.madeinomangate\\.com'),
 ('https://madeinqatar.qa', 'https://www.madeinomangate.com'), ('www.madeinqatar.qa', 'www.madeinomangate.com'),
 ('(www\\.)?madeinqatar\\.qa', '(www\\.)?madeinomangate\\.com'), ('madeinqatar\\.qa', 'madeinomangate\\.com'), ('madeinqatar.qa', 'madeinomangate.com'),
 ('madeinqatargate\\.pages', 'madeinomangate\\.pages'), ('kw0106144-tech/madeinqatargate', 'kw0106144-tech/madeinomangate'), ('madeinqatargate', 'madeinomangate'),
 ('madeinqatar', 'madeinoman'), ('mqa-db', 'mom-db'), ('MQA-', 'MOM-'),
 ('+974 4402 3000', PHONE_SHOW), ('+97444023000', PHONE_E164), ('4402 3000', '9740 0082'),
 ('+974 5512 3456', '+968 9123 4567'), ('+97455123456', '+96891234567'), ('+974 4412 3456', '+968 2412 3456'), ('+974XXXXXXXX', '+968XXXXXXXX'),
 ('+974', '+968'), ("'974'", "'968'"), ('"974"', '"968"'),
 # ---- operator, address
 ('المركز الاتحادي للخدمات والتنظيم', OP_AR), ('Al Markaz Al Ittihadi for Services and Regulation', OP_EN), ('Alethadi Organization and Service Center', OP_EN),
 ('Alethadi organization and service center', OP_EN),
 ('جلوبل بيزنس سنتر، قرية الهتمي، مبنى 36، الدور الرابع، شارع 230، منطقة 27، طريق الكورنيش، الدوحة، قطر', ADDR_AR),
 ('جلوبل بيزنس سنتر، قرية الهتمي، مبنى 36، الدور الرابع، شارع 230، منطقة 27، طريق الكورنيش', STREET_AR),
 ('Global Business Centre, Al Hitmi Village, Building 36, 4th Floor, Street 230, Zone 27, Corniche Road, Doha, Qatar', ADDR_EN),
 ('جلوبل بيزنس سنتر، قرية الهتمي، الدوحة', 'الحيل الجنوبية، مسقط'), ('جلوبل بيزنس سنتر بالدوحة', 'الحيل الجنوبية بمسقط'), ('جلوبل بيزنس سنتر', 'الحيل الجنوبية'),
 # ---- platform name, country
 ('منصة صنع في قطر', 'منصة صنع في عمان'), ('صنع في قطر', 'صنع في عمان'),
 ('Made in Qatar Gate', 'Made in Oman Gate'), ('Made in Qatar', 'Made in Oman'), ('MADE IN QATAR', 'MADE IN OMAN'), ('made in qatar', 'made in oman'),
 ('made_in_qatar', 'made_in_oman'),
 ('بدولة قطر', 'بسلطنة عُمان'), ('لدولة قطر', 'لسلطنة عُمان'), ('دولة قطر', 'سلطنة عُمان'), ('State of Qatar', 'Sultanate of Oman'), ('the State of Oman', 'the Sultanate of Oman'),
 ('Qataris', 'Omanis'), ('Qatari', 'Omani'), ('QATAR', 'OMAN'), ('Qatar', 'Oman'), ('qatar', 'oman'),
 ('qaTime', 'omTime'), ('qaDay', 'omDay'), ('qaHour', 'omHour'),
 ('"QA"', '"OM"'), ("'QA'", "'OM'"), ('ar-QA', 'ar-OM'), ('en-QA', 'en-OM'), ('Asia/Qatar', 'Asia/Muscat'),
 ('3 * 3600e3', '4 * 3600e3'), ('3 * 3600000', '4 * 3600000'), ('3 * 3600 * 1000', '4 * 3600 * 1000'), ('COUNT_TZ = 3', 'COUNT_TZ = 4'),
 ('UTC+3', 'UTC+4'), ('+03:00', '+04:00'), ('🇶🇦', '🇴🇲'),
 ('الدوحة', 'مسقط'), ('الدوحه', 'مسقط'), ('Doha', 'Muscat'), ('doha', 'muscat'),
 # ---- the 8 municipalities → the 11 governorates
 ('البلديات الثماني', 'المحافظات الإحدى عشرة'), ('ثماني بلديات', 'إحدى عشرة محافظة'), ('8 بلديات', '11 محافظة'),
 ('the eight municipalities', 'the 11 governorates'), ('The eight municipalities', 'The 11 governorates'), ('eight municipalities', '11 governorates'),
 ('8 municipalities', '11 governorates'), ('Eight municipalities', '11 governorates'),
 ('بلديات', 'محافظات'), ('بلديت', 'محافظت'), ('بلدية', 'محافظة'),
 ('municipalities', 'governorates'), ('Municipalities', 'Governorates'), ('municipality', 'governorate'), ('Municipality', 'Governorate'),
 ('MUNICIPALITY', 'GOVERNORATE'),
 # ---- currency: Omani rial, no VAT (owner 2026-11-28)
 ('بالريال القطري', 'بالريال العماني'), ('الريال القطري', 'الريال العماني'), ('ريال قطري', 'ريال عماني'), ('ر.ق', 'ر.ع.'),
 ('"QAR"', '"OMR"'), ("'QAR'", "'OMR'"), ('QAR', 'OMR'),
 # ---- the two assistants (config/assistants.mjs): «ريم» Reem and «سالم» Salem, working names pending the owner's approval
 ('MARYAM', 'REEM'), ('JASSIM', 'SALEM'), ('Maryam', 'Reem'), ('Jassim', 'Salem'), ('maryam', 'reem'), ('jassim', 'salem'),
 ('مريم', 'ريم'), ('جاسم', 'سالم'),
]
# Arabic forms of Qatar / Qatari with their prefixes (و، ف، ب، ل، ك، ال) → Oman / Omani
AR_L = 'ء-ي'
QA_RX = re.compile(r'(?<![%s])([وفبلك]?)(ال|لل)?قطر(ي(?:ة|ين|ون|ات|اً|ا)?)?(?![%s])' % (AR_L, AR_L))
def _qa(m):
    pre, al, suf = m.group(1), m.group(2) or '', m.group(3)
    if suf: return pre + al + 'عمان' + suf
    if al: return m.group(0)          # «القطر» (a diameter): not the country
    return pre + 'عُمان'
# colours: the Qatar maroon / gold theme back to the green / red theme (the logo's green and red; owner 2026-11-28)
QA_COLORS = [
 ('#00843D', '#8A1538'), ('#005A2B', '#5E0F27'), ('#0A5C31', '#6E1230'), ('#EEF9F2', '#F8EEF1'), ('#003D1D', '#3F0A1A'), ('#169A50', '#A3204A'),
 ('#04190E', '#1A0610'), ('#E6F0EA', '#F3E6EA'), ('#E6F2EB', '#F6E9ED'), ('#0B2A1A', '#2A0A14'), ('#D2172A', '#9C6F24'), ('#A30F1F', '#7A5418'),
 ('#E23A4B', '#B8862F'), ('#FDECEE', '#FBF3E4'), ('#F5C6CC', '#EBD9B5'), ('#FF6B78', '#E3B868'), ('#2A1214', '#2A2112'),
 ('rgba(210,23,42', 'rgba(156,111,36'), ('rgba(210, 23, 42', 'rgba(156, 111, 36'), ('rgba(0,132,61', 'rgba(138,21,56'), ('rgba(0, 132, 61', 'rgba(138, 21, 56'),
 ('rgba(11,77,43', 'rgba(94,15,39'), ('rgba(11, 77, 43', 'rgba(94, 15, 39'), ('rgba(6,46,25', 'rgba(63,10,26'),
 ('#07120C', '#12080B'), ('#0E1C14', '#1C0F13'), ('#13261B', '#26141A'), ('#E7EFEA', '#F0E8EA'), ('#94A89C', '#A8979C'), ('#1F3528', '#3A2128'),
 ('#2FA968', '#D4587C'), ('#0B3D22', '#4A1023'), ('#10291B', '#2A1018'),
]
COLOR_RX = [(re.compile(re.escape(q), re.I), g) for g, q in QA_COLORS]
SKIP_DIRS = ('/.git/', '/img/', '/media/', '/fonts/', '/node_modules/', '/functions/_gen/', '/tools/assets/')
SKIP_FILES = {'i18n-en.js', 'rebrand_om.py', 'rebrand_om_geo.py', 'rebrand_qa.py', 'rebrand_qa_geo.py', 'rebrand_qa_i18n.py', 'rebrand_qa_names.py',
              'world.js', 'invoice-assets.js', 'madeinqatar-old-urls.txt'}
EXT = ('.py', '.html', '.js', '.mjs', '.json', '.md', '.sql', '.toml', '.yml', '.sh', '.txt', '.css')

def convert(s, rel=''):
    out, last = [], 0
    def seg_conv(seg):
        for a, b in PARK: seg = seg.replace(a, b)
        seg = re.sub(r'(?<![A-Za-z])oman(?![A-Za-z])', '@@P_qa_en@@', seg)   # not «Romania», «woman»
        for a, b in PAIRS: seg = seg.replace(a, b)
        seg = QA_RX.sub(_qa, seg)
        for rx, b in COLOR_RX: seg = rx.sub(b, seg)
        for a, b in UNPARK: seg = seg.replace(a, b)
        return seg
    for m in re.finditer(r'[A-Za-z0-9+/=]{200,}', s):  # base64 runs are kept as they are
        out += [seg_conv(s[last:m.start()]), m.group(0)]; last = m.end()
    out.append(seg_conv(s[last:]))
    return ''.join(out)

if __name__ == '__main__':
    only = sys.argv[1:]
    changed = []
    for root, dirs, files in os.walk(B):
        if any(x in root + '/' for x in SKIP_DIRS): continue
        for f in files:
            p = os.path.join(root, f); rel = p[len(B):]
            if f in SKIP_FILES or not f.endswith(EXT): continue
            if only and rel not in only: continue
            s = open(p, encoding='utf-8').read(); o = convert(s, rel)
            if o != s:
                open(p, 'w', encoding='utf-8').write(o); changed.append(rel)
    if not only:
        for root, dirs, files in os.walk(B, topdown=False):
            if '/.git' in root + '/' or '/node_modules' in root: continue
            for n in files + dirs:
                m = n.replace('maryam', 'reem').replace('jassim', 'salem')
                if m != n: os.rename(os.path.join(root, n), os.path.join(root, m))
    print('changed files:', len(changed))
