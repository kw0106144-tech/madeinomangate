# SEO for every page: description, keywords, canonical, Open Graph, Twitter, JSON-LD (Organization, WebSite, BreadcrumbList + page type)
import json as _json
SITE = 'https://www.madeinomangate.com/'
OG_IMG = SITE + 'img/og-cover.jpg'
# The owner's approved identity text, address, phones and working hours (docs/IDENTITY-APPROVED.md, 2026-11-28), word for word.
# The Arabic address is as the owner's invoice prints it; the English one is our translation (docs/IDENTITY-APPROVED.md 4).
IDENTITY_AR = 'منصة صنع في عمان هي منظومة رقمية متكاملة للصناعة والتوريدات والمشتريات والتصدير، تعمل تحت مظلة اتحاد الصناعات لدول مجلس التعاون الخليجي، أُطلقت في عام 2020، وتُعد المنصة الأولى التي تساعد المصانع العمانية في التوسع محلياً وخليجياً وعالمياً، ووصول المنتجات العمانية إلى حصة سوقية متطورة.'
IDENTITY_EN = 'Made in Oman Gate is an integrated digital ecosystem for industry, supply, procurement and export, operating under the umbrella of the Federation of GCC Industries. Launched in 2020, it is the first platform that helps Omani factories expand locally, across the Gulf and worldwide, and brings Omani products to an advanced market share.'
ADDR_AR = 'مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية، مسقط، سلطنة عُمان'
ADDR_EN = 'Dubai International Hypermarket Building, 2nd Floor, Office 24, Al Hail South, Muscat, Sultanate of Oman'
PHONE_E164, PHONE_SHOW = '+96897400082', '+968 9740 0082'      # the main number, also the platform's WhatsApp
PHONE2_E164, PHONE2_SHOW = '+96822700399', '+968 22 700 399'   # the landline, where a page has room for a second number
WA_NUMBER = '96897400082'                                       # wa.me/<number>
HOURS_AR, HOURS_EN = 'من الأحد للخميس، من 8 صباحاً حتى 4 عصراً؛ الجمعة والسبت إجازة.', 'Sunday to Thursday, 8 am to 4 pm; Friday and Saturday closed.'
# the operator (owner 2026-11-28: «منصة الاتحاد الرقمية» / Federation Digital Platform)
OPERATOR_AR, OPERATOR_EN = 'منصة الاتحاد الرقمية', 'Federation Digital Platform'
# a map link built from the address text itself (no coordinates are invented)
import urllib.parse as _up
MAP_URL = 'https://www.google.com/maps/search/?api=1&query=' + _up.quote(ADDR_AR)
_HOURS = {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], "opens": "08:00", "closes": "16:00"}
# No commercial registration, tax number or social account is published until the owner gives them (docs/OWNER-TODO.md).
ORG = {
    "@type": "Organization", "@id": SITE + "#org", "name": "منصة صنع في عمان", "alternateName": ["Made in Oman Gate", "صنع في عمان"],
    "url": SITE, "logo": {"@type": "ImageObject", "url": SITE + "img/logo-site.png"}, "image": OG_IMG, "foundingDate": "2020",
    "description": IDENTITY_AR,
    "email": "info@madeinomangate.com", "telephone": PHONE_E164,
    "contactPoint": [{"@type": "ContactPoint", "contactType": "customer support", "telephone": [PHONE_E164, PHONE2_E164], "email": "info@madeinomangate.com", "areaServed": "OM", "availableLanguage": ["ar", "en"], "hoursAvailable": _HOURS}],
    "address": {"@type": "PostalAddress", "streetAddress": "مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية", "addressLocality": "مسقط", "addressCountry": "OM"},
    "parentOrganization": {"@type": "Organization", "name": "اتحاد الصناعات لدول مجلس التعاون الخليجي", "alternateName": "Federation of GCC Industries", "url": "https://fgccci.org"},
    "areaServed": [{"@type": "Country", "name": "OM"}, {"@type": "AdministrativeArea", "name": "دول مجلس التعاون لدول الخليج العربية"}]
}
# the office in Muscat (Google Business Profile / local results): the address, phone and working hours given by the owner
OFFICE = {
    "@type": "ProfessionalService", "@id": SITE + "#office", "name": "منصة صنع في عمان", "alternateName": "Made in Oman Gate",
    "description": IDENTITY_AR, "url": SITE + "contact", "image": OG_IMG, "logo": SITE + "img/logo-site.png",
    "telephone": PHONE_E164, "email": "info@madeinomangate.com", "parentOrganization": {"@id": SITE + "#org"},
    "address": ORG["address"], "hasMap": MAP_URL, "areaServed": {"@type": "Country", "name": "OM"},
    "openingHoursSpecification": [_HOURS]
}
WEBSITE = {"@type": "WebSite", "@id": SITE + "#web", "url": SITE, "name": "منصة صنع في عمان", "alternateName": "Made in Oman Gate", "description": IDENTITY_AR, "inLanguage": ["ar-OM", "en"], "publisher": {"@id": SITE + "#org"},
           "potentialAction": {"@type": "SearchAction", "target": {"@type": "EntryPoint", "urlTemplate": SITE + "market?q={search_term_string}"}, "query-input": "required name=search_term_string"}}
BASE_KW = 'صنع في عمان, منصة صناعية, المصانع العمانية, المنتجات الوطنية, B2B عُمان'
# key: (description, keywords, schema type, breadcrumb parent [(name, url)], change frequency, priority)
SEO = {
 'home': ('منصة صنع في عمان: البوابة الرقمية للمصانع العمانية منذ عام 2020. سوق إلكتروني للمنتجات الوطنية، ومناقصات وطلبات أسعار، ومشاريع وفرص في المحافظات الإحدى عشرة وخمسة أسواق تصدير.', 'مناقصات عُمان, طلبات عروض أسعار, سوق المنتجات الوطنية, دليل المصانع, صنع في عمان, تصدير', 'WebPage', [], 'daily', '1.0'),
 'about': ('من نحن: منصة صنع في عمان هي منظومة رقمية متكاملة للصناعة والتوريدات والمشتريات والتصدير، تعمل تحت مظلة اتحاد الصناعات لدول مجلس التعاون الخليجي، أُطلقت في عام 2020، وتُعد المنصة الأولى التي تساعد المصانع العمانية في التوسع محلياً وخليجياً وعالمياً، ووصول المنتجات العمانية إلى حصة سوقية متطورة.', 'عن المنصة, اتحاد الصناعات الخليجي, منصة الاتحاد الرقمية, رؤية ورسالة', 'AboutPage', [], 'monthly', '0.7'),
 'market': ('السوق الإلكتروني للمنتجات العمانية: اشترِ بالجملة من مصانع وموردين ومنافذ بيع في المحافظات الإحدى عشرة، أو اطلب عرض سعر لكميتك، مع الشحن إلى خمسة أسواق.', 'سوق إلكتروني, منتجات عمانية, صنع في عمان, جملة, موردين, منافذ بيع', 'CollectionPage', [], 'daily', '0.9'),
 'offers': ('آخر عروض منافذ البيع في مدن عُمان، مع إبراز المنتجات المصنوعة في عُمان: السعر، والمتجر، والفرع، والمدينة، ومدة العرض، ورابط المصدر.', 'عروض عُمان, تخفيضات, منافذ البيع, منتجات عمانية', 'CollectionPage', [('السوق', 'market.html')], 'daily', '0.8'),
 'offer': ('تفاصيل العرض: السعر قبل وبعد الخصم بالريال العماني، والمتجر والفرع، والمدن التي يتوفر فيها، ومدة العرض ورابط النشرة الرسمية.', 'عرض, سعر, فرع, منتج عماني', 'WebPage', [('آخر العروض', 'offers.html')], 'daily', '0.5'),
 'company': ('ملف المصنع أو الشركة في دليل منصة صنع في عمان: نبذة عن المنشأة، والقطاع، والمحافظة، والمنتجات والخدمات، ومنشآت مشابهة، وطلب عرض سعر مباشر.', 'ملف مصنع, شركة عمانية, مورد في عُمان, منتجات المصنع, طلب عرض سعر', 'WebPage', [('دليل المصانع', 'factories.html')], 'weekly', '0.7'),
 'suppliers': ('دليل الموردين في عُمان: شركات توريد المواد الخام والمعدات والخدمات الصناعية المسجّلة في منصة صنع في عمان، حسب القطاع والمحافظة، مع ملف لكل مورد.', 'موردين عُمان, شركات توريد, مواد خام, معدات صناعية, موردين مسقط', 'CollectionPage', [('دليل المصانع', 'factories.html')], 'weekly', '0.8'),
 'outlets': ('منافذ بيع المنتج العماني: الهايبر ماركت والجمعيات التعاونية في عُمان التي تعرض منتجات المصانع الوطنية، مع أحدث العروض والخصومات على المنتجات المصنوعة في عُمان.', 'منافذ البيع, هايبر ماركت عُمان, الجمعيات التعاونية, عروض المنتجات العمانية, صنع في عمان', 'CollectionPage', [('السوق', 'market.html')], 'daily', '0.7'),
 'factories': ('دليل المصانع في عُمان: مصانع وشركات صناعية في المحافظات الإحدى عشرة مصنّفة حسب القطاع والمحافظة والمنتج، مع ملف تعريفي لكل مصنع.', 'دليل المصانع, مصانع عُمان, شركات صناعية, موردين, مصانع صحار, مصانع الرسيل', 'CollectionPage', [], 'weekly', '0.9'),
 'factory': ('ملف المصنع: المنتجات، والقطاع، والموقع، وأسواق التصدير، والصور، وطلب عرض سعر عبر منصة صنع في عمان.', 'ملف مصنع, مصنع عماني, منتجات, طلب عرض سعر', 'WebPage', [('المصانع', 'factories.html')], 'monthly', '0.6'),
 'dashboard': ('لوحة المصنع: المناقصات وطلبات عروض الأسعار حسب القطاع والمحافظة، والمشاريع والترسيات وأسواق التصدير.', 'مناقصات, طلبات أسعار, لوحة المصنع', 'WebPage', [], 'daily', '0.8'),
 'opportunity': ('كل الفرص المفتوحة: المناقصات وطلبات عروض الأسعار في المحافظات الإحدى عشرة والأسواق الخليجية والدولية، بعنوان كل فرصة وقطاعها ومكانها وآخر موعد لها، والتفاصيل للأعضاء حسب الباقة.', 'الفرص المفتوحة, مناقصات, طلب عرض سعر, مشتريات, توريد', 'WebPage', [('طلبات الأسعار', 'rfqs.html')], 'daily', '0.6'),
 'radar': ('رادار الفرص القطاعي: الفرص محلياً حسب المحافظة وفي الأسواق الخليجية والأفريقية والآسيوية والأوروبية، مع المشاريع والجهات والترسيات والإحصاءات.', 'رادار الفرص, تقرير قطاعي, فرص تصدير, إحصاءات', 'WebPage', [('طلبات الأسعار', 'rfqs.html')], 'daily', '0.7'),
 'winners': ('الشركات الفائزة ونتائج الترسية المعلنة في عُمان: عنوان كل ترسية وتاريخها ومحافظتها، وتفاصيلها (الفائز والقيمة والجهة والمصدر) لأعضاء المنصة.', 'ترسيات, الشركات الفائزة, عقود, نتائج المناقصات', 'CollectionPage', [('طلبات الأسعار', 'rfqs.html')], 'weekly', '0.7'),
 'agencies': ('الجهات الحكومية وشبه الحكومية الطارحة للمناقصات في عُمان حسب القطاع والمحافظة، وترسياتها.', 'جهات حكومية, جهات شبه حكومية, مناقصات, مشتريات حكومية', 'CollectionPage', [('طلبات الأسعار', 'rfqs.html')], 'weekly', '0.6'),
 'entity': ('ملف الجهة أو الشركة: الترسيات والمناقصات المرتبطة بها.', 'ترسية, شركة, جهة حكومية', 'WebPage', [('الشركات الفائزة', 'winners.html')], 'weekly', '0.4'),
 'contractors': ('دليل المقاولين والموردين في عُمان حسب المحافظة والتخصص.', 'مقاولين, موردين, مقاولين عُمان', 'CollectionPage', [('المشاريع', 'projects.html')], 'weekly', '0.6'),
 'projects': ('مشاريع عُمان: المشاريع الحكومية والخاصة في المحافظات الإحدى عشرة ومراحلها، وتفاصيل كل مشروع (القيمة والجهات المنفذة والمواد المطلوبة) لأعضاء المنصة حسب الباقة.', 'مشاريع عُمان, مشاريع البناء, مشاريع مسقط, حزم المواد', 'CollectionPage', [], 'weekly', '0.8'),
 'project': ('تفاصيل المشروع: المالك والمقاول والاستشاري والقيمة والمرحلة وحزم المواد المطلوبة.', 'مشروع, حزم المواد, مقاول, استشاري', 'WebPage', [('المشاريع', 'projects.html')], 'weekly', '0.5'),
 'leads': ('طلبات المواد من المقاولين والاستشاريين في مشاريع عُمان.', 'طلبات مواد, مقاولين, استشاريين', 'CollectionPage', [('المشاريع', 'projects.html')], 'daily', '0.6'),
 'contractor-leads': ('طلبات المواد من المقاولين: الكمية والمحافظة والمهلة والميزانية لكل طلب.', 'طلبات المقاولين, مواد بناء, توريد', 'CollectionPage', [('المشاريع', 'projects.html')], 'daily', '0.7'),
 'consultant-leads': ('طلبات الاستشاريين لإدراج منتجات المصانع الوطنية ضمن قوائم المواد المعتمدة في المشاريع.', 'طلبات الاستشاريين, موافقة المواد, مواصفات', 'CollectionPage', [('المشاريع', 'projects.html')], 'daily', '0.7'),
 'lead': ('تفاصيل طلب المواد: المادة والكمية والمحافظة والمهلة والمشروع المرتبط.', 'طلب مواد, توريد', 'WebPage', [('طلبات المقاولين', 'contractor-leads.html')], 'daily', '0.4'),
 'project-news': ('أخبار المشاريع في عُمان: ترسيات، وبدء تنفيذ، ومراحل جديدة، مع رابط كل مشروع.', 'أخبار المشاريع, ترسيات, مشاريع جديدة', 'CollectionPage', [('المشاريع', 'projects.html')], 'daily', '0.6'),
 'region': ('المحافظات الإحدى عشرة: المناقصات وطلبات الأسعار والمنتجات والمصانع والمشاريع والمناطق الصناعية والحرة في كل محافظة.', 'مسقط, ظفار, مسندم, البريمي, الداخلية, شمال الباطنة, جنوب الباطنة, جنوب الشرقية, شمال الشرقية, الظاهرة, الوسطى, فرص', 'CollectionPage', [], 'daily', '0.8'),
 'map': ('خريطة الفرص في مدن عُمان: المناقصات وطلبات الأسعار والمشاريع والمصانع والمناطق الصناعية والحرة في كل مدينة، مع جداول ورسوم بيانية.', 'خريطة الفرص, مدن عُمان, إحصاءات', 'WebPage', [('المحافظات والمدن', 'region.html')], 'daily', '0.7'),
 'cities': ('المناطق الصناعية والحرة في عُمان حسب المحافظة: مدن مدائن الصناعية كالرسيل وصحار وريسوت ونزوى وصور، والمنطقة الاقتصادية الخاصة بالدقم، والمناطق الحرة في صحار وصلالة والمزيونة، ومصانع كل منطقة.', 'المناطق الصناعية, المناطق الحرة, مدائن, الدقم, صحار, صلالة, الهيئة العامة للمناطق الاقتصادية الخاصة والمناطق الحرة', 'CollectionPage', [('المحافظات والمدن', 'region.html')], 'monthly', '0.7'),
 'export-market': ('أسواق التصدير الخمسة للمصانع العمانية: المحلي والخليجي والأفريقي والآسيوي والأوروبي، بالفرص والمتطلبات والقطاعات.', 'تصدير, أسواق الخليج, أفريقيا, آسيا, أوروبا, صادرات عُمان', 'WebPage', [], 'weekly', '0.7'),
 'intl': ('المنصات الدولية لمنظومة «صنع في»: الخليج والسعودية وعُمان والكويت والبحرين وقطر ومصر وأفريقيا وآسيا وأوروبا.', 'صنع في الخليج, منصات صنع في, منصات دولية', 'CollectionPage', [], 'monthly', '0.5'),
 'register': ('التسجيل والباقات السنوية بالريال العماني: اختر الباقة المناسبة لحجم مصنعك وأسواقك، وارفع السجل التجاري والرخصة التجارية، وتصلك الفاتورة وتعليمات الدفع من فريق المنصة.', 'تسجيل مصنع, باقات, اشتراك, الشريك الاستراتيجي, صنع في عمان', 'WebPage', [], 'monthly', '0.9'),
 'media-center': ('المركز الإعلامي: أخبار الصناعة العمانية بمصادرها، والمرئيات واللقاءات، وأجندة المعارض والفعاليات.', 'أخبار الصناعة, معارض, فعاليات, مرئيات', 'CollectionPage', [], 'daily', '0.7'),
 'bourse': ('البورصة الصناعية: أسعار إغلاق أسهم الشركات الصناعية في بورصة مسقط وأسعار السلع الأساسية، من مصادرها اليومية فقط.', 'بورصة مسقط, أسهم صناعية, حديد التسليح, الألمنيوم', 'WebPage', [], 'daily', '0.6'),
 'deal': ('رحلة الصفقة: من طلب السعر إلى العرض والاتفاق، ودليل جهات التمويل والشحن والتأمين للمصانع.', 'تمويل صناعي, شحن, تأمين, صفقة توريد', 'WebPage', [], 'monthly', '0.5'),
 'track': ('تتبع حالة طلب عرض السعر برقم الطلب.', 'تتبع الطلب, طلب عرض سعر', 'WebPage', [], 'monthly', '0.3'),
 'partners': ('شراكات صناعية بين المصانع الأعضاء في المنصة: تحالفات لدخول المناقصات، وطاقة إنتاجية متاحة أو مطلوبة، ووكلاء للتصدير، وشركاء توسعة.', 'شراكات صناعية, تحالف مناقصات, طاقة إنتاجية', 'WebPage', [], 'weekly', '0.3'),
 'tender-request': ('اطلب مناقصة معيّنة مش لاقيها على المنصة، وفريق المنصة يدوّر عليها ويبعتلك تفاصيلها وكراستها.', 'طلب مناقصة, مناقصات', 'ContactPage', [], 'monthly', '0.5'),
 'contact': ('اتصل بمنصة صنع في عمان: الهاتف والبريد والعنوان في الحيل الجنوبية بمسقط، وأرسل استفسارك أو طلب عرض سعر.', 'اتصل بنا, تواصل, مسقط', 'ContactPage', [], 'yearly', '0.5'),
 'news': ('أخبار الصناعة العمانية والاستثمار والتصدير بمصادرها الأصلية، محدّثة باستمرار.', 'أخبار الصناعة, أخبار المصانع, الاستثمار الصناعي, صنع في عمان', 'CollectionPage', [('المركز الإعلامي', 'media-center.html')], 'daily', '0.7'),
 'videos': ('المرئيات واللقاءات الصناعية: مؤتمرات ولقاءات وجولات مرئية في القطاع الصناعي العماني.', 'فيديو صناعي, لقاءات, مؤتمرات', 'CollectionPage', [('المركز الإعلامي', 'media-center.html')], 'weekly', '0.6'),
 'events': ('رزنامة المعارض والفعاليات الصناعية في عُمان: التواريخ والأماكن والمنظّمون ومواقع التسجيل.', 'معارض عُمان, معارض مسقط, فعاليات صناعية, رزنامة', 'CollectionPage', [('المركز الإعلامي', 'media-center.html')], 'weekly', '0.7'),
 'event': ('تفاصيل المعرض: التاريخ والمكان والأجندة والمنظّم والموقع الرسمي، مع الإضافة إلى التقويم.', 'معرض, فعالية, أجندة', 'WebPage', [('المعارض والفعاليات', 'events.html')], 'weekly', '0.5'),
 'admin': ('لوحة إدارة منصة صنع في عمان.', '', 'WebPage', [], 'yearly', '0.1'),
 'useful-links': ('المراجع الرسمية ومواقع تهمك: دليل الجهات الصناعية في عُمان والخليج وأهمية كل جهة للمصنع: الترخيص، والمطابقة والمواصفات، والمناطق الصناعية والحرة، والتصدير، والضرائب والجمارك.', 'وزارة التجارة والصناعة, المواصفات القياسية العمانية, هيئة المناطق الحرة, الهيئة العامة للضرائب, الهيئة العامة للجمارك', 'CollectionPage', [], 'monthly', '0.6'),
 'tenders': ('المناقصات في عُمان: مناقصات الجهات الحكومية وشبه الحكومية والشركات من مصادرها الرسمية، مقسّمة على المحافظات الإحدى عشرة، بعنوان كل مناقصة وقطاعها وآخر موعد لتقديم العطاءات، وتفاصيلها لأعضاء المنصة.', 'مناقصات عُمان, مناقصات حكومية, مناقصات, عطاءات, مناقصات أوكيو', 'CollectionPage', [], 'daily', '0.9'),
 'rfqs': ('طلبات عروض الأسعار (RFQs) من الشركات والمقاولين في عُمان: المنتج المطلوب والقطاع والموعد النهائي، مقسّمة حسب المحافظة، وتفاصيل كل طلب لأعضاء المنصة.', 'طلبات عروض الأسعار, RFQ, طلبات توريد, مشتريات الشركات, طلبات شراء', 'CollectionPage', [], 'daily', '0.9'),
 'reem': ('@@ASSISTANT_AR@@، مساعدة منصة صنع في عمان بالذكاء الاصطناعي: تشرح خدمات المنصة بالصوت والصورة، وتبحث في المصانع والمنتجات والفرص، وتسجّل مصنعك خطوة بخطوة، بالعربية وبلغتك.', '@@ASSISTANT_AR@@, مساعدة ذكية, مساعد بالذكاء الاصطناعي, تسجيل مصنع, صنع في عمان', 'WebPage', [('عن المنصة', 'about.html')], 'monthly', '0.6'),
 'salem': ('@@ADVISOR_AR@@، مستشار الأعمال بالذكاء الاصطناعي لأعضاء باقتي الشريك الأساسي والشريك الاستراتيجي في منصة صنع في عمان: الفرص، وملف الشركة، وإيميلات المشترين، والتقرير اليومي.', '@@ADVISOR_AR@@, مستشار أعمال, الشريك الاستراتيجي, الشريك الأساسي, صنع في عمان', 'WebPage', [('عن المنصة', 'about.html')], 'monthly', '0.6'),
 'legal': ('المركز القانوني لمنصة صنع في عمان: الشروط والأحكام، واتفاقية العضوية، وسياسة الخصوصية وحماية البيانات الشخصية، والاسترداد، وإخلاء مسؤولية المناقصات، والشكاوى.', 'الشروط والأحكام, سياسة الخصوصية, حماية البيانات الشخصية, سياسة الاسترداد, المركز القانوني', 'WebPage', [], 'yearly', '0.4'),
}
# Cloudflare Pages serves every page at its clean address (/about; /about.html answers 308 → /about): canonical, hreflang, Open Graph,
# breadcrumbs, the sitemap and llms.txt name that address, never one that redirects. English is the same page with ?lang=en
# (data/i18n.js); functions/_middleware.js gives that address its own canonical, <html lang="en" dir="ltr"> and the English title and
# description of /seo-en.json (written below).
def PURL(key):
    return SITE + ('' if key in ('home', 'index') else key)
def _abs(u):
    u = u.split('#')[0]
    return SITE + ('' if u in ('', 'home.html', 'index.html') else re.sub(r'\.html$', '', u))
# pages that are never indexed (private, staff, pointers), the item templates that show one record only after a #fragment, which a
# search engine does not see (their records are reached from the lists), and the members-only pages a visitor is sent on from
# (site.py PAGE_GATES → the plans): noindex, follow — kept out of the sitemap
NOINDEX = ('admin', 'dashboard', 'advisor', 'pay', 'pay-admin', '404', 'factory', 'master-taxonomy', 'partners')  # partners: «شراكات صناعية», members only (partners.part.py)
TEMPLATES = ('project', 'lead', 'entity', 'offer', 'event', 'company')
def _hidden(key):
    ov = (globals().get('PAGE_SEO') or {}).get(key)
    return key in NOINDEX or key in TEMPLATES or key in (globals().get('PAGE_GATES') or {}) or bool(ov and ov.get('noindex'))
def _crumbs(title, key, parents):
    items = [{"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": SITE}]
    for i, (n, u) in enumerate(parents):
        items.append({"@type": "ListItem", "position": i + 2, "name": n, "item": _abs(u)})
    if key != 'home':
        items.append({"@type": "ListItem", "position": len(items) + 1, "name": title.split(' – ')[0], "item": PURL(key)})
    return {"@type": "BreadcrumbList", "itemListElement": items}
def _ld(o):
    # JSON inside <script>: a "</" in a text never closes the tag
    return _json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
# the assistants' own pictures on their pages (Open Graph, Twitter and the page's JSON-LD)
PAGE_IMG = {'reem': 'img/reem.jpg', 'salem': 'img/salem.jpg'}
def seo_head(key, title):
    d = SEO.get(key) or (title, '', 'WebPage', [], 'weekly', '0.5')
    desc, kw, typ, parents = d[0], d[1], d[2], d[3]
    ov = (globals().get('PAGE_SEO') or {}).get(key)  # a page with its own texts and JSON-LD (profiles.part.py: one page per company)
    if ov: desc, kw, typ, parents = ov['desc'], ov['kw'], 'WebPage', ov['parents']
    if key in NOINDEX[:6]:  # advisor: @@ADVISOR_EN@@, the partner members' advisor (signed-in members only)
        return '<meta name="robots" content="noindex, nofollow">\n'
    url = PURL(key)
    page_obj = {"@type": typ, "@id": url + "#page", "url": url, "name": title, "description": desc, "inLanguage": "ar-OM", "isPartOf": {"@id": SITE + "#web"}, "publisher": {"@id": SITE + "#org"}}
    if key in ('about', 'contact', 'home'):
        page_obj["about"] = {"@id": SITE + "#org"}
    img = SITE + PAGE_IMG[key] if key in PAGE_IMG else OG_IMG
    if key in PAGE_IMG:
        page_obj["primaryImageOfPage"] = {"@type": "ImageObject", "url": img}
    if ov and ov.get('main'):
        page_obj["mainEntity"] = {"@id": ov['main']}
    graph = [ORG, WEBSITE, page_obj, _crumbs(title, key, parents)]
    if key in ('home', 'about', 'contact'):
        graph.insert(1, OFFICE)
    for x in (ov or {}).get('ld', []):
        graph.append(x)
    for x in (globals().get('PAGE_LD') or {}).get(key, []):  # extra nodes of a page (assistants.part.py: the assistant + its FAQPage)
        graph.append(x)
    t = title.replace('"', '&quot;'); dd = desc.replace('"', '&quot;')
    robots = 'noindex, follow' if _hidden(key) else 'index, follow, max-image-preview:large'
    return ('<meta name="description" content="%s">\n<meta name="keywords" content="%s">\n<meta name="robots" content="%s">\n'
            '<link rel="canonical" href="%s">\n<link rel="alternate" hreflang="ar-OM" href="%s">\n' + ('<link rel="alternate" hreflang="en" href="%s?lang=en">\n' if not ov or ov.get('en') else '<!-- %s: no English pair -->\n') + '<link rel="alternate" hreflang="x-default" href="%s">\n'
            '<meta name="theme-color" content="#005A2B">\n<link rel="icon" href="img/logo-site.png">\n<link rel="apple-touch-icon" href="img/logo-site.png">\n<link rel="manifest" href="manifest.webmanifest">\n'
            '<meta property="og:type" content="%s">\n<meta property="og:site_name" content="منصة صنع في عمان">\n<meta property="og:locale" content="ar_OM">\n<meta property="og:locale:alternate" content="en_US">\n<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n<meta property="og:image" content="%s">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="%s">\n<meta name="twitter:description" content="%s">\n<meta name="twitter:image" content="%s">\n'
            '<script type="application/ld+json">%s</script>\n') % (dd, BASE_KW + (', ' + kw if kw else ''), robots, url, url, url, url, 'website' if key == 'home' else 'article', t, dd, url, img, t, dd, img, _ld({"@context": "https://schema.org", "@graph": graph}))

# ---- sitemap <lastmod>: the date of the last commit that changed what the page shows (its part file and the data files it reads).
# Without the full git history (a shallow checkout dates every file with the last commit) the date is left out rather than guessed.
_PART_OF = {}
def _part_of(key):
    if not _PART_OF:
        for f in sorted(os.listdir(B)):
            if f.endswith(('.part.py', '.part.html')):
                for k in re.findall(r"PAGES\['([a-z0-9-]+)'\]\s*=", open(B + f, encoding='utf-8').read()):
                    _PART_OF.setdefault(k, []).append(f)
        _PART_OF.setdefault('home', []).append('home2.part.html'); _PART_OF.setdefault('market', []).append('market.part.html')
        _PART_OF.setdefault('dashboard', []).append('dash.part.html')
    return _PART_OF.get(key, [])
_GLOBAL_DATA = ('plan.js', 'guard.js', 'mig-api.js', 'opps.js', 'mig-inquiry.js', 'regions.js', 'i18n.js', 'i18n-en.js', 'captions.js', 'holo.js', 'reem-call.js', 'reem-live.js', 'seo.js')
# data every page loads but only these pages show (news, tenders, awards, events and the market closes are in data/real.js)
_REAL_PAGES = ('home', 'news', 'media-center', 'events', 'tenders', 'winners', 'bourse', 'region', 'map', 'radar', 'export-market', 'useful-links', 'cities')
def _git_date(files):
    import subprocess
    try:
        if subprocess.run(['git', '-C', B, 'rev-parse', '--is-shallow-repository'], capture_output=True, text=True).stdout.strip() != 'false':
            return ''
        return subprocess.run(['git', '-C', B, 'log', '-1', '--format=%cs', '--'] + files, capture_output=True, text=True, timeout=30).stdout.strip()
    except Exception:
        return ''
def _lastmod(OUT, key):
    ov = (globals().get('PAGE_SEO') or {}).get(key)
    if ov and ov.get('src'):
        d = _git_date([f for f in ov['src'] if os.path.exists(B + f)])
        return d if re.match(r'^\d{4}-\d{2}-\d{2}$', d) else ''
    fs = list(_part_of(key))
    try:
        h = open(OUT + key + '.html', encoding='utf-8').read()
        fs += ['data/' + x for x in sorted(set(re.findall(r'<script src="data/([a-z0-9-]+\.js)', h))) if x not in _GLOBAL_DATA and x not in ('real.js', 'factories.js')]
    except OSError:
        pass
    if key in _REAL_PAGES: fs.append('data/real.js')
    if key in ('home', 'factories', 'region', 'suppliers', 'about', 'map'): fs.append('data/factories.js')
    fs = [f for f in fs if os.path.exists(B + f)]
    d = _git_date(fs) if fs else ''
    return d if re.match(r'^\d{4}-\d{2}-\d{2}$', d) else ''

ROBOTS_PRIVATE = ['/dashboard', '/advisor', '/pay', '/api/']
# search engines and the AI search / answer engines that send visitors to the platform (functions/_middleware.js COPIER never matches them)
ROBOTS_WELCOME = ['Googlebot', 'Bingbot', 'Google-Extended', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Applebot', 'DuckDuckBot']
def seo_files(OUT, keys):
    keys = [k for k in keys if not _hidden(k)] + [k for k in (globals().get('PROFILE_KEYS') or []) if not _hidden(k)]
    seen, urls = set(), ''
    for k in keys:
        u = PURL(k)
        if u in seen: continue
        seen.add(u)
        d = SEO.get(k, ('', '', '', [], 'monthly', '0.6'))
        lm = _lastmod(OUT, k)
        urls += '<url><loc>%s</loc>%s<changefreq>%s</changefreq><priority>%s</priority></url>\n' % (u, '<lastmod>%s</lastmod>' % lm if lm else '', d[4], d[5])
    open(OUT + 'sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')
    dis = ''.join('Disallow: %s\n' % x for x in ROBOTS_PRIVATE)
    open(OUT + 'robots.txt', 'w', encoding='utf-8').write(
        '# منصة صنع في عمان · Made in Oman Gate — ' + SITE + '\n# The private pages (the factory dashboard, the partners\' advisor, invoices, the API) are not for search engines.\n\n'
        'User-agent: *\nAllow: /\n' + dis + '\n'
        '# Search engines and AI search assistants are welcome (same rules)\n' + ''.join('User-agent: %s\n' % a for a in ROBOTS_WELCOME) + 'Allow: /\n' + dis + '\n'
        'Sitemap: ' + SITE + 'sitemap.xml\n')
    open(OUT + 'manifest.webmanifest', 'w', encoding='utf-8').write(_json.dumps({"name": "منصة صنع في عمان", "short_name": "صنع في عمان", "lang": "ar", "dir": "rtl", "start_url": "/", "display": "standalone", "background_color": "#FFFFFF", "theme_color": "#005A2B", "icons": [{"src": "img/logo-site.png", "sizes": "520x252", "type": "image/png", "purpose": "any"}]}, ensure_ascii=False, indent=1))
    seo_llms(OUT, keys)
    seo_en(OUT, keys)

# ---- /llms.txt (Arabic + English) and /en/llms.txt (English): what the platform is and where its sections are, for AI assistants.
# Public sections only, no member details (tenders, RFQs, awards and projects are members-only beyond their titles).
LLMS_SECTIONS = [  # (key, Arabic, English)
    ('home', 'الصفحة الرئيسية', 'Home'), ('about', 'عن المنصة', 'About the platform'), ('factories', 'دليل المصانع والشركات العمانية', 'Directory of Oman factories and companies'),
    ('gcc-branches', 'فروع المصانع الخليجية في عُمان (من مصادر عامة)', 'GCC Factory Branches in Oman (public sources)'),
    ('market', 'السوق الإلكتروني للمنتجات العمانية', 'Marketplace of Oman-made products'), ('suppliers', 'دليل الموردين', 'Suppliers directory'),
    ('tenders', 'المناقصات في عُمان (العناوين للجميع، التفاصيل للأعضاء)', 'Tenders in Oman (titles public, details for members)'),
    ('rfqs', 'طلبات عروض الأسعار (العناوين للجميع، التفاصيل للأعضاء)', 'Requests for quotation (titles public, details for members)'),
    ('opportunity', 'كل الفرص المفتوحة', 'All open opportunities'), ('winners', 'الترسيات المعلنة', 'Announced contract awards'), ('projects', 'مشاريع عُمان', 'Oman projects'),
    ('region', 'المحافظات الإحدى عشرة', 'The 11 governorates'), ('cities', 'المناطق الصناعية والحرة', 'Industrial and free zones'), ('map', 'خريطة الفرص', 'Opportunity map'),
    ('export-market', 'أسواق التصدير', 'Export markets'), ('intl', 'منصات «صنع في» الدولية', 'The international «Made in» platforms'),
    ('offers', 'عروض منافذ البيع', 'Retail offers'), ('outlets', 'منافذ بيع المنتج العماني', 'Outlets selling Oman products'), ('bourse', 'البورصة الصناعية', 'Industrial stock prices'),
    ('news', 'أخبار الصناعة العمانية', 'Oman industry news'), ('events', 'المعارض والفعاليات', 'Exhibitions and events'), ('videos', 'المرئيات واللقاءات', 'Videos and interviews'),
    ('reem', '@@ASSISTANT_AR@@: مساعدة المنصة للزوار', '@@ASSISTANT_EN@@: the platform\'s assistant for visitors'), ('salem', '@@ADVISOR_AR@@: مستشار الأعمال لأعضاء باقات الشريك', '@@ADVISOR_EN@@: the business advisor of the partner plans'),
    ('register', 'الباقات والتسجيل', 'Plans and registration'), ('useful-links', 'المراجع الرسمية', 'Official references'), ('legal', 'المركز القانوني والخصوصية', 'Legal centre and privacy'),
    ('contact', 'اتصل بنا', 'Contact'),
]
def seo_llms(OUT, keys):
    C = globals().get('COUNTS') or {}
    live = [x for x in LLMS_SECTIONS if x[0] in keys]
    cnt_ar = cnt_en = ''
    if C.get('N_DIR') and C.get('N_MPROD', C.get('N_PROD')):
        cnt_ar = '- في الدليل اليوم %s منشأة، وفي السوق %s منتج (أرقام محسوبة من بيانات المنصة عند كل بناء).\n' % (C['N_DIR'], C.get('N_MPROD', C['N_PROD']))
        cnt_en = '- Today the directory lists %s establishments and the marketplace %s products (computed from the platform\'s data at every build).\n' % (C['N_DIR'], C.get('N_MPROD', C['N_PROD']))
    en = ('# Made in Oman Gate (منصة صنع في عمان)\n\n> ' + IDENTITY_EN + '\n\n'
          '- Website: ' + SITE + ' (Arabic; English: add ?lang=en to any address)\n'
          '- Operator: ' + OPERATOR_EN + ' (منصة الاتحاد الرقمية), Muscat, Oman\n'
          '- Office: ' + ADDR_EN + ' · Phone / WhatsApp ' + PHONE_E164 + ' · Landline ' + PHONE2_E164 + ' · ' + HOURS_EN + '\n'
          '- E-mail: info@madeinomangate.com\n' + cnt_en +
          '- Tenders, RFQs, awards and project details are for registered members (the public lists show each item\'s title); company contact details are never published: buyers reach companies through the platform.\n\n'
          '## Sections\n' + ''.join('- [%s](%s)\n' % (e, PURL(k) + '?lang=en') for k, a, e in live) + '\n'
          '## Optional\n- [Sitemap](' + SITE + 'sitemap.xml)\n- [Arabic version of this file](' + SITE + 'llms.txt)\n')
    ar = ('# منصة صنع في عمان (Made in Oman Gate)\n\n> ' + IDENTITY_AR + '\n\n'
          '- الموقع: ' + SITE + ' (بالعربية؛ والإنجليزية بإضافة ?lang=en إلى أي عنوان)\n'
          '- المشغّل: ' + OPERATOR_AR + '، مسقط\n'
          '- المكتب: ' + ADDR_AR + ' · الهاتف وواتساب ' + PHONE_SHOW + ' · الهاتف الأرضي ' + PHONE2_SHOW + ' · ' + HOURS_AR + '\n'
          '- البريد: info@madeinomangate.com\n' + cnt_ar +
          '- تفاصيل المناقصات وطلبات الأسعار والترسيات والمشاريع للأعضاء المسجّلين (القوائم العامة تعرض عنوان كل فرصة)؛ ولا تُنشر بيانات تواصل الشركات: يصل المشتري إلى الشركة عن طريق المنصة.\n\n'
          '## الأقسام\n' + ''.join('- [%s](%s)\n' % (a, PURL(k)) for k, a, e in live) + '\n'
          '## English\n\n' + en.split('\n\n', 1)[1])
    open(OUT + 'llms.txt', 'w', encoding='utf-8').write(ar)
    os.makedirs(OUT + 'en', exist_ok=True)
    open(OUT + 'en/llms.txt', 'w', encoding='utf-8').write(en)

# ---- /seo-en.json: the English <title> and description of each page (from the dictionary data/i18n-en.js), for
# functions/_middleware.js on ?lang=en. A text with any Arabic left untranslated is left out (the page then translates it itself).
_AR = re.compile(r'[؀-ۿ]')
_NUMRX = re.compile(r'[0-9٠-٩][0-9٠-٩,.:%/\-]*')
_D_EN = None
def _en(s):
    global _D_EN
    if _D_EN is None:
        t = open(B + 'data/i18n-en.js', encoding='utf-8').read().split('\n', 1)[1]
        _D_EN = _json.loads(t[len('window.I18N_EN='):].rstrip().rstrip(';'))
    s = re.sub(r'\s+', ' ', s).strip()
    if not _AR.search(s): return s
    nums = []
    k = _NUMRX.sub(lambda m: nums.append(m.group(0)) or '{n}', s)
    v = _D_EN.get(k)
    if v is not None:
        it = iter(nums); v = re.sub(r'\{n\}', lambda m: next(it, ''), v)
        return None if _AR.search(v) else v
    for sep in (' – ', ' — ', ' · ', ' | ', ': '):
        if sep in s:
            parts = [_en(x) for x in s.split(sep)]
            return None if any(x is None for x in parts) else sep.join(parts)
    return None
def seo_en(OUT, keys):
    P = globals().get('pages') or {}
    m = {}
    for k in keys:
        ov = (globals().get('PAGE_SEO') or {}).get(k)
        if ov:
            if ov.get('en'): m['/' + k] = {"t": ov['t_en'], "d": ov['d_en']}
            continue
        if k not in P: continue
        t = _en(P[k][0]); d = _en((SEO.get(k) or ('',))[0] or '')
        if t or d:
            m['/' + ('' if k == 'home' else k)] = {"t": t or "", "d": d or ""}
    _json.dump(m, open(OUT + 'seo-en.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('seo: %d pages, English title %d, description %d' % (len(m), sum(1 for v in m.values() if v['t']), sum(1 for v in m.values() if v['d'])))
