# دليل المطوّر — منصة صنع في عمان · Made in Oman Gate (www.madeinomangate.com)

نسخة من منصة صنع في قطر (وهي نسخة من منصة صنع في الإمارات) بنفس كل شيء، محوّلة لسلطنة عُمان (صاحب المنصة 2026-11-28: «زي صنع في
الإمارات / قطر بنفس كل حاجه»). **لا يوجد موقع عُماني قديم**: لا تحويلات لروابط قديمة (أُزيل `deploy/old_urls.py` وقائمته).

- نصوص التعريف والتواصل المعتمدة: `docs/IDENTITY-APPROVED.md`. لا يُكتب في الموقع شيء غيرها عن هوية المنصة.
- الناقص عن قصد (السجل التجاري، مفاتيح بوابة الدفع، حسابات التواصل، Anam …): `docs/OWNER-TODO.md`.
- الفاتورة («فاتورة / INVOICE»، بدون ضريبة: صاحب المنصة 2026-11-28): `tools/invoice/` (`seller.json` المصدر الوحيد للمُصدر والحساب البنكي في
  بنك ظفار، `template.py`، `build_assets.py` يولّد `functions/_lib/invoice-assets.js` و`data/bank.js`؛ لا يُعدّلان باليد) ← `functions/_lib/invoice-pdf.js`
  و`invoice-doc.js` (آيبان عُماني OM، 23 خانة). بيانات البنك على الفاتورة وصفحة الدفع فقط (`deploy/check.py`).
- المبالغ في الكود بأجزاء المئة من الريال (`fee × 100`)؛ N-Genius يستلم البيسة (1/1000) عند الحدود فقط (`functions/_lib/pay-ngenius.js` `ngValue`).
- كود المتصفح ES5 فقط (`var`، `function`، بدون `let`/`const`/arrow/template literals). كود الخادم (`functions/`) ES modules حديث.
- لا أرقام مخترعة ولا صفوف «تجريبية»: كل رقم في الصفحات محسوب من البيانات وقت البناء (`deploy/check.py` يرفض غير ذلك).
- لا بقايا من منصة قطر: `deploy/check.py` يرفض أي «قطر / Qatar / QAR / QNB / Alethadi / المركز الاتحادي / madeinqatar» في المخرجات، إلا في قائمة
  تذكر دول الخليج الست (أو قاموس الترجمة لنصوص `deploy/leak-allow.txt`)، ويرفض حساب الفاتورة القديمة (ORANGE INVESTMENT) في أي مكان.

## 1) البنية
| المسار | المحتوى |
|---|---|
| `site.py` + `*.part.py` + `*.part.html` | مولّد الموقع: كل ملف يسجّل صفحة أو أكثر في `PAGES`. `factory-profile.html` يُقرأ لأجل الـ CSS الأساسي فقط |
| `seo.part.py` | الوصف والكلمات وJSON-LD لكل صفحة، وثوابت الهوية (`IDENTITY_*`، `ADDR_*`، `PHONE_*`، `PHONE2_*`، `WA_NUMBER`، `HOURS_*`، `OPERATOR_*`) |
| `data/` | ملفات المتصفح: البيانات (`window.*`) والسكربتات. `data/i18n-en.js` قاموس العربي ← الإنجليزي (يُعدّل بـ `tools/i18n_add.py`) |
| `config/assistants.mjs` | اسما المساعدين «ريم» Reem و«سالم» Salem ورقما شخصيتيهما في Anam (اتعملوا 2026-11-28: `docs/OWNER-TODO.md` البند 9). المكان الوحيد للأسماء |
| `config/plans.json` | الباقات الخمس بالريال العماني (المصدر الوحيد للصفحات؛ الخادم في `functions/_lib/inquiries.js`) |
| `functions/` | Cloudflare Pages Functions: `_middleware.js` (البوابة، تحويل `madeinomangate.com` إلى `www`، رؤوس الأمان)، `api/*` (التسجيل والفواتير، الدخول، ريم وسالم، البريد اليومي، الفرص للأعضاء)، `_lib/` المنطق، `_tests/` الاختبارات |
| `schema/*.sql` | جداول D1 (`mom-db`، الربط `DB`)، إضافية وقابلة لإعادة التشغيل فقط (`deploy/check_schema.py`) |
| `deploy/` | `build.sh` (البناء + الفحص)، `check.py` (+ `leak-allow.txt`)، `bust.py`، `names.py`، `ci-deploy.sh`، `dns-switch.py`، `firewall.py` |
| `tools/` | `make_om_images.py` (الصور البديلة وبطاقات المحافظات)، `i18n_add.py`، `opps_split.mjs`، `build_index.mjs`، `dir_contacts.py`، `invoice/` (قالب الفاتورة، أعلاه)، و`rebrand_om*.py` (سكربتات التحويل من قطر، شُغّلت مرة واحدة: لا تُشغّل ثانية؛ `rebrand_qa*.py` تاريخ تحويل قطر) |
| `docs/reem/`، `docs/salem/`، `docs/assist/` | نصوص الشخصيتين وأدواتهما لـ Anam (مطبّقة في Anam 2026-11-28؛ أي تعديل هنا يتنقل للشخصية في Anam Lab) |
| `.github/workflows/` | `deploy-site` (عند الدفع إلى `main` فقط)، `member-daily`، `salem-daily`، `owner-report` (رسائل يومية بتوقيت عُمان UTC+4)، `dns-switch` و`firewall` (يدوي) |

## 2) المحافظات والرموز
المحافظات الإحدى عشرة، ورموزها في كل البيانات والروابط (`region.html#MCT` …):
`MCT` مسقط · `DHO` ظفار · `MUS` مسندم · `BUR` البريمي · `DAK` الداخلية · `BTN` شمال الباطنة · `BTS` جنوب الباطنة · `SHS` جنوب الشرقية ·
`SHN` شمال الشرقية · `DHA` الظاهرة · `WUS` الوسطى (`data/regions.js`). السوق المحلي في البحث والتقارير رمزه `om`، وقطر `qa` كدولة خليجية.
التوقيت: Asia/Muscat (UTC+4). العملة: الريال العماني (OMR)، بدون ضريبة قيمة مضافة على فواتير المنصة (قرار صاحب المنصة 2026-11-28، `VAT_BP = 0`).

## 3) البيانات ومصادرها (2026-11-28)
| الملف | المحتوى |
|---|---|
| `data/factories.js` | 717 منشأة صناعية: 712 من دليل القاطنين العام لـ«مدائن» (ems.madayn.om، مرحلة الإنتاج، نشاط صناعي) و5 مصانع كبيرة من مواقعها الرسمية؛ 33 قطاعاً. بيانات تواصل رسمية فقط: هاتف أرضي، وبريد عام منشور على موقع الشركة (`functions/_lib/dir-contacts.js` يولّده `tools/dir_contacts.py`) |
| `data/zones.js` | 21 مدينة ومنطقة: مدن مدائن الصناعية وواحة المعرفة مسقط والمنطقة الحرة بالمزيونة (madayn.om)، والمنطقة الاقتصادية الخاصة بالدقم والمناطق الحرة بصحار وصلالة ومطار مسقط ومدينة خزائن (opaz.gov.om)؛ الإحداثيات من OpenStreetMap |
| `data/regions.js` | المحافظات الإحدى عشرة؛ السكان (المركز الوطني للإحصاء والمعلومات كما تنشره وزارة الخارجية) والمساحة حيث تُنشر في `regions.part.py` |
| `data/real.js` | 39 خبراً من «مدائن» بروابطها، و172 مناقصة عُمانية مفتوحة من لوحة إسناد العامة (مجلس المناقصات)، و60 مناقصة دولية مفتوحة |
| `data/registry.js` | الشركات ذات المواقع الرسمية من الدليل + 8 جهات شراء (مجلس المناقصات، أوكيو، تنمية نفط عُمان، نماء، عُمانتل، الغاز الطبيعي المسال، أسياد، مدائن) |
| `data/oldprod.js` | 209 منتجات حقيقية لـ24 شركة من الدليل، كل منتج كما تعرضه الشركة في صفحتها العامة (رابطه محفوظ في الصف)، بالعربي والإنجليزي، بلا أسعار ولا صور ولا تواصل، موسومة «بيانات من مصادر عامة – غير مسجّل في المنصة» ومربوطة بملف الشركة (صاحب المنصة 2026-12-04: «حط يا بيه واعمل بحث»). المصدر `tools/om_data/products-public.tsv` ← `python3 -I tools/om_data/build_products.py && python3 -I tools/i18n_add.py tools/om_data/products-en.json` |
| فارغ عن قصد | `oldfac.js`، `oldtend.js`، `oldrfq.js`، `offers.js`، `videos.js`، المشاريع، المعارض، الترسيات: تُملأ من الأعضاء ومن المصادر الرسمية |

## 4) أوامر
```bash
node --test functions/_tests/*.test.mjs          # اختبارات الخادم
python3 deploy/check_schema.py schema            # جداول D1: إضافية فقط
bash deploy/build.sh /dev/shm/om/site             # البناء + الفحص (يجب أن ينتهي بـ "check: OK")
cd /dev/shm/om/site && python3 -m http.server 8080   # عرض محلي؛ الإنجليزية: ?lang=en
```
فحص ES5: `for f in data/*.js; do acorn --ecma5 --silent "$f" >/dev/null || echo "NOT ES5: $f"; done` (acorn 8.14.0).

## 5) النشر
- لا نشر من جلسة تطوير. الـ workflow `deploy-site` ينشر عند الدفع إلى `main` بشرط وجود `CLOUDFLARE_API_TOKEN` في GitHub secrets:
  يبني ويفحص، يجد قاعدة D1 `mom-db` أو ينشئها ويطبّق `schema/*.sql`، يضع أسرار Pages، ثم يرفع إلى مشروع `madeinomangate`.
- النشر يحدّث أدوات عُمان في Anam بس (العنوان على موقع عُمان)، وما يغيّرش الشخصيات؛ متغير المستودع `ANAM_CONNECT=0` يوقف ده.
- العنوان المؤقت `madeinomangate.pages.dev` عليه `noindex`. الدومين يُحوّل بـ `dns-switch` يدوياً بكلمة صاحب المنصة.
- الأسرار: الأسماء فقط في المستودع (`docs/OWNER-TODO.md` البند 11)، القيم عند صاحب المنصة.
