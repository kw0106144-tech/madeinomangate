# نصوص التعريف المعتمدة — منصة صنع في عمان · Made in Oman Gate

هذه النصوص هي المرجع الوحيد لتعريف المنصة في الموقع (الرئيسية، عن المنصة، اتصل بنا، الفوتر، المركز القانوني، JSON-LD، `/llms.txt`)
وفي ملفات المساعدين (`docs/reem/`، `docs/salem/`). لا يُغيَّر حرف منها إلا بكلمة صاحب المنصة. ما لم يعتمده صاحب المنصة بعد مكتوب في
`docs/OWNER-TODO.md`، ولا يُكتب في الموقع حتى يُعتمد.

## 1) جملة التعريف (نص صاحب المنصة المعتمد لكل المنصات الخليجية، باسم سلطنة عُمان)
«منصة صنع في عمان هي منظومة رقمية متكاملة للصناعة والتوريدات والمشتريات والتصدير، تعمل تحت مظلة اتحاد الصناعات لدول مجلس التعاون الخليجي، أُطلقت في عام 2020، وتُعد المنصة الأولى التي تساعد المصانع العمانية في التوسع محلياً وخليجياً وعالمياً، ووصول المنتجات العمانية إلى حصة سوقية متطورة.»

English (used by `data/i18n-en.js`, `/llms.txt`, `seo.part.py` `IDENTITY_EN`):
"Made in Oman Gate is an integrated digital ecosystem for industry, supply, procurement and export, operating under the umbrella of the
Federation of GCC Industries. Launched in 2020, it is the first platform that helps Omani factories expand locally, across the Gulf and
worldwide, and brings Omani products to an advanced market share."

الرؤية: «المرجع الرقمي الأول» (كما في منصتي الإمارات وقطر).

## 2) رسمية، وليست خاصة (صاحب المنصة 2026-11-28، لكل المنصات الخليجية)
«منصة صنع في عمان منصة رسمية تابعة لاتحاد الصناعات لدول مجلس التعاون الخليجي، المسؤول عن الترويج للمنتجات الوطنية.»
English: "Made in Oman Gate is an official platform affiliated with the Federation of GCC Industries, which is responsible for promoting
national products."

- لا تُوصف المنصة أبداً بأنها «خاصة» أو «مستقلة».
- لا تُكتب جمل نفي عن طبيعة المنصة («ليست جهة حكومية»، «ليست جهة مشتريات / تعاقد»، «ليست طرفاً»، «طرفاً ملزماً» …): صاحب المنصة شالها
  من كل المنصات. المسموح هو الوصف الإيجابي لما تفعله المنصة، وأن التقديم على المناقصات يتم عبر
  البوابات الرسمية. ولا جمل عن عدم ضمان الترسية أو العقود أو المبيعات أو عدد الفرص، ولا في المركز القانوني ولا عند المساعدين (صاحب
  المنصة 2026-12-04: «شيلهم كلهم من المركز القانوني والشخصيات»).
- مبادرة «صنع في» (اعتماد المنتج والعلامة) جهة مختلفة عن المنصة. لا يُذكر اسم أي برنامج عُماني بعينه حتى يحدده صاحب المنصة
  (`docs/OWNER-TODO.md`).

## 3) المشغّل (صاحب المنصة 2026-11-28)
- «المشغّل: منصة الاتحاد الرقمية» — English: "Operator: Federation Digital Platform".
- اسم الحساب البنكي للمنصة: FEDERATION DIGITAL PLATFORM (البند 6).

## 4) بيانات التواصل (معتمدة، صاحب المنصة 2026-11-28)
| | عربي | English |
|---|---|---|
| المقر | مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية، مسقط، سلطنة عُمان | Dubai International Hypermarket Building, 2nd Floor, Office 24, Al Hail South, Muscat, Sultanate of Oman |
| الهاتف وواتساب | ‎+968 9740 0082 | +968 9740 0082 (also WhatsApp: wa.me/96897400082) |
| الهاتف الأرضي | ‎+968 22 700 399 | +968 22 700 399 |
| البريد | info@madeinomangate.com | info@madeinomangate.com |
| الموقع | www.madeinomangate.com | www.madeinomangate.com |
| ساعات العمل | من الأحد للخميس، من 8 صباحاً حتى 4 عصراً؛ الجمعة والسبت إجازة | Sunday to Thursday, 8 am to 4 pm; Friday and Saturday closed |

- العنوان العربي كما طُبع على فاتورة المنصة التي أرسلها صاحب المنصة؛ **العنوان الإنجليزي ترجمتنا** (لم يُنشر رسمياً بالإنجليزية).
- حيث تتسع الصفحة لرقم واحد فقط يُكتب ‎+968 9740 0082؛ الرقم الأرضي يظهر في الفوتر وصفحة اتصل بنا وJSON-LD و`/llms.txt`.
- من الفاتورة القديمة لم يؤخذ إلا بيانات المنصة: لا اسم العميل ولا سجله ولا رقمه الضريبي ولا تواصله.

أماكن الاستخدام: `seo.part.py` (`ADDR_AR/EN`، `PHONE_E164`، `PHONE_SHOW`، `PHONE2_*`، `WA_NUMBER`، `HOURS`، `OPERATOR_AR/EN`، JSON-LD
`Organization` و`ProfessionalService`، `/llms.txt`)، الفوتر وشريط الأعلى (`site.py`)، صفحة اتصل بنا (`pages.part.py`)، المركز القانوني
(`legal.part.py`)، عن المنصة (`about.part.py`)، رسائل البريد (`functions/_lib/mail.js`، `mail-center.js`)، `data/bot.js`،
و`data/reem-call.js` (`WA_TEAM`).

## 5) المساعدان (صاحب المنصة 2026-11-28: الاسمان والصورتان معتمدة)
- **«ريم» Reem**: مساعدة المنصة للزوار والتسجيل (الصفحة `/reem`).
- **«سالم» Salem**: مستشار الأعمال لأعضاء باقتي الشريك الأساسي والشريك الاستراتيجي (الصفحة `/salem`).
- الاسمان في مكان واحد: `config/assistants.mjs` (الموقع يكتبهما وقت البناء عبر `deploy/names.py`، والخادم يقرأهما من
  `functions/_lib/names.js`). الصور (من صاحب المنصة): `img/reem.jpg`، `img/salem.jpg` ونسخها المقصوصة والمصغّرة.
- اللهجة: عُمانية في المكالمة والردود (`docs/reem/system-prompt.md`، `docs/salem/system-prompt.md`).
- الشخصيتان أُنشئتا في Anam في 2026-11-28 بموافقة صاحب المنصة (`docs/OWNER-TODO.md` البند 9).

## 6) الفاتورة والدفع (صاحب المنصة 2026-11-28)
- «فاتورة / INVOICE» عادية من غير ضريبة: لا سطر ضريبة قيمة مضافة ولا رقم ضريبي ولا QR (لا ضرائب على المنصات الخليجية: قطر وعُمان والكويت).
- الحساب البنكي: باسم FEDERATION DIGITAL PLATFORM في بنك ظفار (BANK DHOFAR)، بأرقامه في المكان الوحيد `tools/invoice/seller.json`
  (يظهر على الفاتورة وصفحة الدفع فقط: `data/bank.js`، `functions/_lib/invoice-assets.js`؛ لا تُكتب أرقامه في أي ملف آخر).
- الأسعار السنوية بالريال العماني (من غير ضريبة): تسجيل بيانات الشركة فقط 400 · الأساسية 1,000 · المميزة 2,500 · الشريك الأساسي 5,000 ·
  الشريك الاستراتيجي 10,000 (`config/plans.json`، `functions/_lib/inquiries.js`).
