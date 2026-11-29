# Legal center + official references (useful links)
LEGAL_CSS = COMMON_CSS + '''
.lg-wrap { display: grid; grid-template-columns: 270px minmax(0, 1fr); gap: 22px; align-items: start; }
.lg-side { position: sticky; top: 84px; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
.lg-side input { border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px; font: inherit; margin-bottom: 6px; }
.lg-side a { display: flex; gap: 10px; align-items: center; padding: 9px 10px; border-radius: 10px; color: var(--fg); font-weight: 700; font-size: .92rem; }
.lg-side a:hover { background: var(--green-soft); }
.lg-side a.on { background: var(--green); color: #fff; }
.lg-side a .i { width: 26px; text-align: center; flex: none; }
.lg-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.lg-cards a { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 6px; color: var(--fg); transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
.lg-cards a:hover { transform: translateY(-3px); border-color: var(--green); box-shadow: 0 12px 24px -18px rgba(0,0,0,.4); }
.lg-cards a b { font-size: .95rem; } .lg-cards a small { color: var(--muted); line-height: 1.6; } .lg-cards a .i { font-size: 1.5rem; }
.lg-doc { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 26px 28px; line-height: 2; }
.lg-doc article { display: none; } .lg-doc article.on { display: block; animation: lgIn .35s ease; }
@keyframes lgIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.lg-doc h2 { font-size: 1.35rem; margin: 0 0 4px; color: var(--green-dark, #005A2B); }
.lg-doc h3 { font-size: 1.02rem; margin: 18px 0 4px; }
.lg-doc p, .lg-doc li { color: var(--fg); font-size: .96rem; }
.lg-doc ol, .lg-doc ul { padding-inline-start: 22px; margin: 6px 0; }
.lg-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; color: var(--muted); font-size: .84rem; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px dashed var(--line); }
.lg-meta .sp { flex: 1; }
.lg-meta button { border: 1px solid var(--line); background: var(--surface); border-radius: 99px; padding: 4px 12px; font: inherit; font-size: .82rem; cursor: pointer; color: var(--fg); }
.lg-meta button:hover { border-color: var(--green); color: var(--green); }
.lg-note { background: #FDECEE; border: 1px solid #F5C6CC; border-radius: 12px; padding: 12px 14px; font-size: .9rem; margin: 12px 0; }
.lg-laws { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; margin-top: 10px; }
.lg-laws a { border: 1px solid var(--line); border-radius: 12px; padding: 12px; color: var(--fg); display: flex; flex-direction: column; gap: 2px; }
.lg-laws a:hover { border-color: var(--green); } .lg-laws small { color: var(--muted); }
.lg-help { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; background: linear-gradient(90deg, #005A2B, #00843D); color: #fff; border-radius: 16px; padding: 18px 20px; }
.lg-help b { font-size: 1.05rem; } .lg-help .btn { background: #fff; color: #005A2B; }
.lg-ph { list-style: none; padding: 0 !important; display: grid; gap: 8px; }
.lg-ph li { display: flex; gap: 12px; align-items: center; border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; line-height: 1.7; font-size: .9rem; }
.lg-ph img { width: 96px; height: 54px; object-fit: cover; border-radius: 8px; flex: none; }
.lg-ph div { min-width: 0; overflow-wrap: anywhere; } .lg-ph small { color: var(--muted); } .lg-ph bdi[dir] { white-space: nowrap; }
mark.lgm { background: #FFE58F; padding: 0 2px; border-radius: 3px; }
@media (max-width: 900px) { .lg-wrap { grid-template-columns: 1fr; } .lg-side { position: static; flex-direction: row; overflow-x: auto; padding: 8px; } .lg-side input { display: none; } .lg-side a { white-space: nowrap; flex: none; } .lg-doc { padding: 18px 16px; } }
@media print { .site-hdr, .util, .site-ftr, .lg-side, .lg-cards, .lg-help, .phero, .lg-meta button, .wa-float, .sanad, .sanad-btn, .sanad-tip { display: none !important; } .lg-doc { border: 0; padding: 0; } .lg-doc article { display: block !important; page-break-after: always; } }
'''

LG = [
 ('status', '🏛️', 'الوضع القانوني للمنصة', 'هوية المنصة ومشغّلها الرسمي وترخيصه وحدود دورها.'),
 ('terms', '📜', 'الشروط والأحكام', 'شروط استخدام المنصة وخدماتها لجميع الزوار والأعضاء.'),
 ('membership', '🪪', 'اتفاقية العضوية والباقات', 'الباقات السنوية، والتوثيق، والتجديد، والتزامات العضو.'),
 ('privacy', '🔒', 'سياسة الخصوصية وحماية البيانات', 'كيف نجمع البيانات ونستخدمها ونحميها وفق قانون حماية البيانات الشخصية العُماني.'),
 ('refund', '↩️', 'سياسة الإلغاء والاسترداد', 'حالات الإلغاء، ومدد الاسترداد، وطريقة تقديم الطلب.'),
 ('tenders', '📑', 'إخلاء مسؤولية المناقصات والمشتريات', 'مصادر المناقصات، وعدم ضمان الترسية، وحدود مسؤولية المنصة.'),
 ('rfq', '🤝', 'قواعد طلبات الأسعار والصفقات', 'ضوابط نشر الطلبات والعروض والتعامل بين المشترين والمصانع.'),
 ('ip', '©️', 'الملكية الفكرية والمحتوى', 'حقوق المنصة وحقوق الأعضاء في المحتوى والعلامات.'),
 ('cookies', '🍪', 'سياسة ملفات الارتباط', 'أنواع ملفات الارتباط وأغراضها وطريقة التحكم بها.'),
 ('complaints', '⚖️', 'الشكاوى وتسوية النزاعات', 'آلية الشكوى، والمدد، والقانون الواجب التطبيق والاختصاص القضائي.'),
 ('laws', '📚', 'القوانين والتشريعات المرجعية', 'التشريعات العمانية التي تستند إليها سياسات المنصة.'),
 ('photos', '🖼️', 'مصادر الصور', 'مصوّرو الصور الحقيقية في المنصة وتراخيصها وروابطها الأصلية.'),
]

LG_BODY = {
'status': '''<p>منصة <b>صنع في عمان</b> (Made in Oman Gate – madeinomangate.com) منصة رقمية متخصصة في القطاع الصناعي، تعمل <b>منذ عام 2020</b> على ربط المصانع والشركات الوطنية في المحافظات الإحدى عشرة بالمشترين والمقاولين والمستثمرين داخل الدولة وخارجها، تحت مظلة <b>اتحاد الصناعات لدول مجلس التعاون الخليجي</b>.</p>
<h3>1. المشغّل الرسمي</h3><p>تُشغَّل المنصة وتُدار من قِبل <b>منصة الاتحاد الرقمية</b>، وهو المسؤول عن التشغيل التقني للمنصة وخدمات الاشتراك ودعم الأعضاء وملفات المصانع وإشعارات الفرص وخدمات معلومات الأعمال.</p>
<ul><li>رقم السجل التجاري والرخصة وبيانات مُصدر الفواتير: تُضاف عند اعتمادها من صاحب المنصة.</li><li>العنوان: مبنى هايبر ماركت دبي العالمية، الدور الثاني، مكتب 24، الحيل الجنوبية، مسقط، سلطنة عُمان.</li><li>الهاتف: <span dir="ltr">+968 9740 0082</span></li><li>البريد الرسمي: info@madeinomangate.com</li><li>ساعات العمل: من الأحد للخميس، من 8 صباحاً حتى 4 عصراً؛ الجمعة والسبت إجازة.</li></ul>
<h3>2. طبيعة دور المنصة</h3><ul><li>المنصة <b>دليل وسوق إلكتروني ووسيط معلوماتي</b> يعرض المصانع ومنتجاتها، وينشر طلبات الأسعار والفرص والمناقصات من مصادرها.</li><li>المنصة لا تطرح مناقصات حكومية بصفتها في أي محافظة، ولا تقيّم العطاءات، ولا تختار الفائزين، ولا تُرسي العقود نيابة عن أي جهة.</li><li>المنصة <b>لا تقدّم تمويلاً ولا تتوسط فيه</b>، وتكتفي بالإحالة إلى الجهات الرسمية المختصة.</li><li>رسوم العضوية مقابل خدمات المنصة الرقمية والمعلوماتية وخدمات الظهور ودعم الأعمال، وليست رسوماً لمناقصة أو ترسية أو تسجيل حكومي، ولا تضمن أي نتيجة تجارية.</li><li>تصل المشترك فاتورة الاشتراك وتعليمات الدفع من فريق المنصة.</li><li>العلاقة التعاقدية في أي صفقة قائمة بين المشتري والمورّد مباشرة.</li></ul>''',
'terms': '''<p>باستخدامك المنصة فإنك تقرّ بقراءة هذه الشروط وقبولها. إن لم توافق عليها فيُرجى عدم استخدام المنصة.</p>
<h3>1. التعريفات</h3><ul><li><b>المنصة:</b> موقع صنع في عمان (madeinomangate.com) وتطبيقاته وخدماته.</li><li><b>المشغّل:</b> منصة الاتحاد الرقمية – مسقط.</li><li><b>العضو:</b> المنشأة المسجّلة في إحدى الباقات المدفوعة.</li><li><b>الزائر:</b> كل من يتصفح المنصة دون عضوية.</li><li><b>المحتوى:</b> النصوص والصور والبيانات والملفات المنشورة على المنصة.</li></ul>
<h3>2. أهلية الاستخدام</h3><p>يجب أن يكون المستخدم منشأة مرخّصة أو شخصاً مفوّضاً عنها، وأن تكون البيانات المقدَّمة صحيحة ومحدّثة ومصرّحاً بنشرها.</p>
<h3>3. الاستخدام المقبول</h3><ul><li>عدم نشر بيانات مضللة أو منتجات مخالفة للقوانين أو للمواصفات القياسية المعتمدة في الدولة.</li><li>عدم جمع بيانات الأعضاء آلياً أو استخدامها في رسائل غير مرغوبة.</li><li>عدم انتحال صفة جهة أو منشأة أخرى.</li><li>عدم محاولة اختراق المنصة أو تعطيلها، وهي أفعال يجرّمها قانون مكافحة جرائم تقنية المعلومات الصادر بالمرسوم السلطاني رقم 12/2011.</li></ul>
<h3>4. الحسابات</h3><p>العضو مسؤول عن سرية بيانات الدخول وعن كل ما يتم عبر حسابه، ويلتزم بإبلاغ المنصة فوراً عند الاشتباه بأي استخدام غير مصرح به.</p>
<h3>5. المصادر الرسمية</h3><p>يظل المستخدم مسؤولاً عن مراجعة متطلبات أي مناقصة أو فرصة ومواعيدها وشروط الأهلية والمواصفات وإجراءات التقديم من مصدرها الرسمي قبل اتخاذ أي إجراء، وعند توفر مصدر رسمي للجهة المتعاقدة تكون مستنداته وتعليماته هي المرجع المعتمد.</p>
<h3>6. حق التعديل والإيقاف</h3><p>يحق للمنصة تعديل الخدمات أو هذه الشروط، وإيقاف أي حساب يخالفها بعد الإشعار، مع حفظ حق العضو في الاعتراض وفق سياسة الشكاوى.</p>
<h3>7. حدود المسؤولية</h3><p>تبذل المنصة العناية المعقولة في التحقق من المنشآت، لكنها لا تضمن جودة المنتجات أو تنفيذ الصفقات أو ترسية أي مناقصة، ولا تتحمّل الأضرار غير المباشرة الناتجة عن التعامل بين الأطراف، وذلك في الحدود التي يجيزها القانون.</p>''',
'membership': '''<h3>1. التسجيل بالباقات</h3><p>لا يوجد تسجيل مجاني في المنصة؛ يتم التسجيل عبر <b>باقات اشتراك سنوية</b> تُحدَّد وفقاً لحجم المصنع وطاقته الإنتاجية: تسجيل بيانات فقط (400 ريال عماني)، والأساسية (1,000 ريال عماني)، والمميزة (2,500 ريال عماني)، والشريك الأساسي (5,000 ريال عماني)، والشريك الاستراتيجي (10,000 ريال عماني) سنوياً. ويظهر للمشترك قبل إتمام الطلب اسم الباقة ورسومها ومدتها ونطاقها ومقدّم الخدمة.</p>
<h3>2. التوثيق</h3><ul><li>يقدّم العضو السجل التجاري والرخصة التجارية أو الصناعية، والشعار، والاستمارة مختومة وموقّعة.</li><li>تُراجَع الطلبات خلال 3 أيام عمل، ويحق للمنصة رفض الطلب أو طلب استكمال المستندات.</li><li>شارة «موثّق» تعني اكتمال المستندات الرسمية، ولا تعني ضمان المنتجات.</li></ul>
<h3>3. التسجيل الإلكتروني والتسجيل في المقر</h3><p>يمكن التسجيل عبر المنصة إلكترونياً أو بالحضور إلى مقر المنصة في مسقط، ويحصل العضو في الحالتين على الحساب والمزايا ذاتها. وتصل المشترك الفاتورة وتعليمات الدفع من فريق المنصة.</p>
<h3>4. مدة الاشتراك والتجديد</h3><p>مدة الاشتراك <b>12 شهراً</b> من تاريخ التفعيل ما لم يُنص على غير ذلك في الطلب أو الفاتورة، ويُشعَر العضو قبل انتهائها بثلاثين يوماً. عدم التجديد يُوقف ظهور الملف وتلقي الطلبات دون حذف البيانات لمدة 90 يوماً.</p>
<h3>5. الترقية</h3><p>يجوز الترقية إلى باقة أعلى في أي وقت مع احتساب الفرق نسبياً للمدة المتبقية.</p>
<h3>6. التزامات العضو</h3><ul><li>تحديث بيانات المنتجات والأسعار والطاقة الإنتاجية.</li><li>الرد على طلبات الأسعار بجدية وخلال المدد المحددة.</li><li>الالتزام بالمواصفات القياسية العمانية واشتراطات المطابقة الصادرة عن وزارة التجارة والصناعة وترويج الاستثمار والقوانين ذات العلاقة.</li></ul>
<h3>7. لا ضمان لترسية أو عقد</h3><p>لا يضمن التسجيل أو الاشتراك التأهل لمناقصة أو نجاح التقديم أو الإدراج في قائمة مختصرة أو الحصول على أمر شراء أو عقد، ولا حداً أدنى لعدد الفرص أو قيمتها؛ إذ تبقى القرارات التجارية وقرارات المشتريات لدى المشترين والجهات المتعاقدة المعنية.</p>''',
'privacy': '''<p>تلتزم المنصة بحماية البيانات الشخصية وفق <b>قانون حماية البيانات الشخصية الصادر بالمرسوم السلطاني رقم 6/2022</b> والقوانين ذات العلاقة في سلطنة عُمان. والمسؤول عن معالجة البيانات هو مشغّل المنصة: منصة الاتحاد الرقمية – مسقط.</p>
<h3>1. البيانات التي نجمعها</h3><ul><li>بيانات المنشأة: الاسم، السجل التجاري والرخصة التجارية أو الصناعية، العنوان، القطاع، المنتجات والشهادات.</li><li>بيانات المفوّض: الاسم، المسمى الوظيفي، البريد، الهاتف المتحرك.</li><li>بيانات الاستخدام: الصفحات المزارة، وعمليات البحث، ونوع الجهاز، بشكل إحصائي.</li><li>بيانات الدفع: تُعالَج لدى مزوّد بوابة الدفع مباشرة، ولا تحتفظ المنصة ببيانات البطاقات.</li></ul>
<h3>2. أغراض المعالجة</h3><ul><li>إنشاء الحساب وتوثيقه وتقديم الخدمات.</li><li>إرسال طلبات الأسعار والفرص المطابقة لقطاع العضو.</li><li>إصدار الفواتير والوفاء بالالتزامات القانونية.</li><li>تحسين المنصة وقياس أدائها.</li></ul>
<h3>3. الإفصاح</h3><p>لا نبيع البيانات الشخصية. ولا نُفصح عنها إلا للمشترين والموردين ذوي الصلة بالقدر اللازم للخدمة، أو لمقدّمي الخدمات المتعاقد معهم (الاستضافة، الدفع، الاتصالات)، أو للجهات المختصة عند وجود التزام قانوني.</p>
<h3>4. حقوق صاحب البيانات</h3><ul><li>الحق في الحصول على المعلومات المتعلقة بمعالجة بياناته.</li><li>الحق في الوصول إلى بياناته وطلب نقلها.</li><li>الحق في تصحيحها أو تحديثها.</li><li>الحق في طلب مسحها عند انتفاء الحاجة إليها.</li><li>الحق في تقييد المعالجة أو الاعتراض عليها، والرجوع عن الموافقة.</li></ul>
<h3>5. الحفظ والأمان</h3><p>تُحفظ البيانات على خوادم آمنة مع التشفير أثناء النقل وضوابط وصول مناسبة، مع العلم أن أي خدمة عبر الإنترنت لا يمكنها ضمان الأمان المطلق. وتُحتفظ البيانات للمدة اللازمة لتقديم الخدمات والوفاء بالالتزامات القانونية ثم تُمسح.</p>
<h3>6. التواصل</h3><p>لممارسة حقوقك راسل: info@madeinomangate.com، وقد نطلب تحققاً معقولاً من الهوية قبل معالجة الطلب، وسنرد خلال 30 يوماً.</p>''',
'refund': '''<h3>1. رفض الطلب بعد الدفع</h3><p>إذا رُفض طلب العضوية بعد الدفع لعدم استيفاء المستندات، يُسترد المبلغ كاملاً.</p>
<h3>2. الإلغاء قبل التفعيل</h3><p>يجوز للمشترك تقديم طلب إلغاء خلال <b>يومي عمل (2)</b> من تاريخ الدفع، بشرط ألا تكون خدمات الاشتراك الجوهرية قد فُعّلت أو قُدّمت، ويُسترد المبلغ في هذه الحالة كاملاً.</p>
<h3>3. الإلغاء بعد التفعيل</h3><p>بعد تفعيل العضوية وبدء الخدمات الرقمية المتعاقد عليها (مثل إنشاء ملف المصنع أو الوصول إلى الفرص أو التقارير أو البيانات)، لا يُسترد المبلغ كقاعدة عامة ويستمر الاشتراك حتى نهاية مدته، وذلك دون إخلال بالحقوق المقررة قانوناً.</p>
<h3>4. خدمات الإعلانات والبنرات</h3><p>لا تُسترد قيمة الحملات الإعلانية بعد بدء النشر، ويمكن تأجيلها قبل البدء بـ 48 ساعة.</p>
<h3>5. طريقة الطلب والمدة</h3><p>يُقدَّم طلب الاسترداد من لوحة المصنع أو بالبريد info@madeinomangate.com، ويُعاد المبلغ المعتمد بوسيلة الدفع الأصلية خلال 14 يوم عمل من الموافقة، ويُصدر للعضو إشعار دائن بالمبلغ المسترد.</p>''',
'tenders': '''<h3>1. مصادر المناقصات</h3><p>قد تأتي معلومات المناقصات وطلبات العروض والمشاريع المعروضة في المنصة من <b>المصادر الرسمية المفتوحة</b> (مثل بوابة المناقصات الإلكترونية لمجلس المناقصات «إسناد»، ومواقع الجهات والشركات الحكومية وشبه الحكومية كمجموعة أوكيو وشركة تنمية نفط عُمان ومجموعة نماء)، أو من المشترين وشركاء الأعمال والأعضاء المسجلين، وتُنشر بغرض الإعلام والتنبيه فقط مع الإشارة إلى المصدر.</p>
<h3>2. المرجعية</h3><ul><li>المرجع الوحيد لشروط المنافسة ومواعيدها وكراسة الشروط هو <b>الجهة المالكة للمنافسة</b> ومنصتها الرسمية.</li><li>يجب على المصنع التحقق من المتطلبات الأصلية والمواعيد وشروط الأهلية والمواصفات من المصدر قبل التقدّم.</li></ul>
<h3>3. حدود المسؤولية</h3><p>المنصة لا علاقة لها بالتأهيل أو التقييم أو الترسية أو العقود، ولا تتحكم في قرارات المشترين أو الجهات المتعاقدة ولا تضمنها، ولا تتحمل مسؤولية أي تعديل أو إلغاء تجريه الجهة المالكة.</p>
<h3>4. لا ضمان للترسية</h3><p>لا يضمن الاشتراك في المنصة التأهل لأي مناقصة أو الفوز بها أو الحصول على أمر شراء أو عقد حكومي أو تجاري.</p>
<h3>5. الشركات الفائزة</h3><p>تُعرض نتائج الترسية كما أعلنتها الجهات رسمياً، ولأي منشأة طلب تصحيح بياناتها عبر قسم الشكاوى.</p>''',
'rfq': '''<h3>1. نشر الطلبات</h3><ul><li>يجب أن يكون الطلب حقيقياً ومحدد المواصفات والكمية ومكان التسليم.</li><li>يحق للمنصة مراجعة الطلب قبل نشره أو إخفاء بيانات التواصل حتى توثيق الطالب.</li><li>الطلبات الواردة هاتفياً أو بالحضور تُسجَّل يدوياً من فريق المنصة بالضوابط نفسها.</li></ul>
<h3>2. تقديم العروض</h3><ul><li>العرض المقدَّم ملزم لمقدمه خلال مدة صلاحيته المعلنة.</li><li>يُمنع التلاعب بالأسعار أو الاتفاق المسبق بين المتنافسين بما يخالف قانون حماية المنافسة ومنع الاحتكار الصادر بالمرسوم السلطاني رقم 67/2014.</li></ul>
<h3>3. التعاقد والتنفيذ</h3><p>التعاقد والدفع والتسليم تتم بين الطرفين مباشرة، ولا تحتفظ المنصة بأموال الصفقات ولا تعمل وسيطاً للدفع بينهما. وننصح بتوثيق الاتفاق كتابياً وفق قانون المعاملات المدنية وقانون التجارة، ويُعتدّ بالتوقيع والمستند الإلكتروني وفق قانون المعاملات الإلكترونية.</p>
<h3>4. التقييمات</h3><p>يحق للطرفين تقييم التجربة بعد التنفيذ، ويُحذف التقييم المسيء أو غير المرتبط بصفقة حقيقية.</p>''',
'ip': '''<h3>1. حقوق المنصة</h3><p>اسم المنصة وشعارها وتصميمها وقواعد بياناتها محمية وفق <b>قانون حقوق المؤلف والحقوق المجاورة الصادر بالمرسوم السلطاني رقم 65/2008</b> وقانون حقوق الملكية الصناعية الصادر بالمرسوم السلطاني رقم 67/2008، ويُمنع نسخها أو إعادة نشرها دون إذن كتابي.</p>
<h3>2. محتوى الأعضاء</h3><p>يحتفظ العضو بملكية الصور والشعارات والكتالوجات التي يرفعها، ويضمن أنه يملك حق نشرها، ويمنح المنصة ترخيصاً غير حصري لعرضها والترويج لها داخل المنصة وقنواتها طوال مدة العضوية.</p>
<h3>3. الإبلاغ عن انتهاك</h3><p>لصاحب أي حق الإبلاغ عن محتوى منتهك عبر البريد الرسمي مع ما يثبت الملكية، ويُزال المحتوى المخالف خلال 5 أيام عمل من ثبوت الانتهاك.</p>''',
'cookies': '''<h3>1. ما ملفات الارتباط؟</h3><p>ملفات نصية صغيرة تُحفظ في المتصفح لتذكّر تفضيلاتك وتحسين تجربتك.</p>
<h3>2. الأنواع المستخدمة</h3><ul><li><b>ضرورية:</b> تسجيل الدخول، وتذكّر اللغة، وحجم الخط.</li><li><b>تحليلية:</b> قياس الزيارات بشكل مجمّع لتحسين المحتوى.</li><li><b>تسويقية:</b> لا تُفعّل إلا بموافقتك.</li></ul>
<h3>3. التحكم</h3><p>يمكنك حذف ملفات الارتباط أو تعطيلها من إعدادات المتصفح، مع العلم أن تعطيل الضرورية قد يؤثر في عمل بعض الخدمات. وتُعامل أي بيانات شخصية تُجمع عبرها وفق سياسة الخصوصية.</p>''',
'complaints': '''<h3>1. تقديم الشكوى</h3><p>تُقدَّم الشكوى عبر <a href="contact.html">نموذج التواصل</a> أو البريد info@madeinomangate.com أو الهاتف <span dir="ltr">+968 9740 0082</span> مع ذكر رقم العضوية أو رقم الطلب والمستندات المؤيدة.</p>
<h3>2. المدد</h3><ul><li>إشعار بالاستلام خلال يوم عمل.</li><li>الرد المبدئي خلال 5 أيام عمل.</li><li>القرار النهائي خلال 15 يوم عمل.</li></ul>
<h3>3. النزاعات بين الأعضاء</h3><p>تسعى المنصة للتوفيق الودي بين الأطراف.</p>
<h3>4. القانون الواجب التطبيق</h3><p>تخضع هذه الشروط والسياسات لقوانين <b>سلطنة عُمان</b>، ويُحال أي نزاع يتعذر حلّه ودياً إلى <b>المحاكم المختصة في سلطنة عُمان</b>.</p>''',
'laws': '''<p>تستند سياسات المنصة إلى التشريعات العمانية التالية، ويمكن الاطلاع على نصوصها الرسمية عبر موقع وزارة العدل والشؤون القانونية (mjla.gov.om):</p>
<div class="lg-laws">
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون حماية البيانات الشخصية</b><small>المرسوم السلطاني رقم 6/2022</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون مكافحة جرائم تقنية المعلومات</b><small>المرسوم السلطاني رقم 12/2011</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون المعاملات الإلكترونية</b><small>المرسوم السلطاني رقم 69/2008</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون حماية المستهلك</b><small>المرسوم السلطاني رقم 66/2014</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون حماية المنافسة ومنع الاحتكار</b><small>المرسوم السلطاني رقم 67/2014</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون حقوق المؤلف والحقوق المجاورة</b><small>المرسوم السلطاني رقم 65/2008</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون حقوق الملكية الصناعية (ومنها العلامات التجارية)</b><small>المرسوم السلطاني رقم 67/2008</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون المعاملات المدنية</b><small>المرسوم السلطاني رقم 29/2013 – المرجع العام للعقود بين الأطراف</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون التجارة</b><small>المرسوم السلطاني رقم 55/90</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون الشركات التجارية</b><small>المرسوم السلطاني رقم 18/2019</small></a>
<a href="https://mjla.gov.om/" rel="noopener" target="_blank"><b>قانون المناقصات</b><small>المرسوم السلطاني رقم 36/2008 – المرجع لمشتريات الجهات الحكومية</small></a>
</div>''',
}

# «مصادر الصور / Photo credits»: the real photographs of the site (docs/PHOTO-CREDITS.md) with the author, the licence and the
# original's link that their licences require; (file, where it is used, subject, author, licence, licence URL, Commons page)
PHOTOS = [
 ('img/og-cover.jpg', 'صورة المشاركة على الشبكات الاجتماعية', 'كورنيش مطرح عند الغروب – مسقط', 'Andrew Moore', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0', 'https://commons.wikimedia.org/wiki/File:Desert_Dusk_I._Muttrah_Corniche.jpg'),
 ('img/hero-poster.jpg', 'الصورة الرئيسية للصفحة الأولى', 'مصفاة الدقم – محافظة الوسطى', 'AbdullahAlMaani', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Duqm_Refinery.jpg'),
 ('img/hero.jpg', 'صورة الخلفية العامة للصفحات', 'الحوض الجاف في الدقم', 'AbdullahAlMaani', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Duqm_DryDock.jpg'),
 ('img/about-poster.jpg', 'صورة صفحة عن المنصة', 'ميناء السلطان قابوس في مطرح – مسقط', 'Abubakr Saeed from Muscat, Oman, Sudan', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0', 'https://commons.wikimedia.org/wiki/File:Maritime_Majesty_-_Flickr_-_Abubakr_Saeed.jpg'),
 ('img/office-backdrop.jpg', 'خلفية المكالمة المرئية مع المساعدين', 'مساحة عمل مشتركة حديثة', 'Nguyendinhtruong2020', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Winplace-coworking-space.jpg'),
 ('img/rg-MCT.jpg', 'صورة محافظة مسقط', 'كورنيش مطرح وقلعة مطرح – مسقط', 'Juozas Šalna', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'https://commons.wikimedia.org/wiki/File:Muttrah_Corniche_2.jpg'),
 ('img/rg-DHO.jpg', 'صورة محافظة ظفار', 'ميناء صلالة', 'Balou46', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:OM-Salalah-hafen.jpg'),
 ('img/rg-BUR.jpg', 'صورة محافظة البريمي', 'جامع السلطان قابوس في البريمي', 'Jabirzaan241', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0', 'https://commons.wikimedia.org/wiki/File:SULTAN_QABOOS_MASJID_AL_BURAIMI.jpg'),
 ('img/rg-DAK.jpg', 'صورة محافظة الداخلية', 'قلعة نزوى ومئذنة الجامع', 'Martin Falbisoner', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Nizwa_Fort_and_Minaret_of_Friday_Mosque.JPG'),
 ('img/rg-BTN.jpg', 'صورة محافظة شمال الباطنة', 'قلعة صحار', 'Vilphy Pulickan from Sohar, Oman', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'https://commons.wikimedia.org/wiki/File:Sohar_Fort_%2850931966771%29.jpg'),
 ('img/rg-BTS.jpg', 'صورة محافظة جنوب الباطنة', 'قلعة الرستاق', 'Davide Mauro', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Al_Rustaq_Fort_05.jpg'),
 ('img/rg-SHS.jpg', 'صورة محافظة جنوب الشرقية', 'مصنع السفن الخشبية في صور', 'Dr. Thomas Liptak', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Oman%2C_Sur%2C_Dhow_shipyard.jpg'),
 ('img/rg-SHN.jpg', 'صورة محافظة شمال الشرقية', 'وادي بني خالد', 'Richard Bartz', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'https://commons.wikimedia.org/wiki/File:Wadi_Bani_Khalid_East_RB.jpg'),
 ('img/rg-DHA.jpg', 'صورة محافظة الظاهرة', 'قلعة عبري', 'J. R. Schmid', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0', 'https://commons.wikimedia.org/wiki/File:Ibri%2C_Oman_%282013%29.jpg'),
 ('img/rg-WUS.jpg', 'صورة محافظة الوسطى', 'ميناء الصيد في الدقم', 'AbdullahAlMaani', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Duqm_Fishing_Port.jpg'),
 ('img/sec/food.jpg', 'صورة قطاع في دليل المصانع والسوق', 'إنتاج الجبن في مصنع ألبان', 'MatthiasKabel', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/', 'https://commons.wikimedia.org/wiki/File:Production_of_cheese_1.jpg'),
 ('img/sec/water.jpg', 'صورة قطاع في دليل المصانع والسوق', 'خط تعبئة مياه الشرب', 'Spc. Brian Barbour', 'Public domain', '', 'https://commons.wikimedia.org/wiki/File:Water_Plant_Bottles_Water_for_Troops_DVIDS158855.jpg'),
 ('img/sec/chem.jpg', 'صورة قطاع في دليل المصانع والسوق', 'علب دهانات', 'United Soybean Board', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'https://commons.wikimedia.org/wiki/File:Open_Soy_Paint_Cans_(10481725136).jpg'),
 ('img/sec/glass.jpg', 'صورة قطاع في دليل المصانع والسوق', 'فرن صهر في مصنع زجاج', 'GabrielleMerk', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0', 'https://commons.wikimedia.org/wiki/File:Hergiswil-Glass-Factory.1.jpg'),
 ('img/sec/alu.jpg', 'صورة قطاع في دليل المصانع والسوق', 'كتل الألمنيوم المعدّة للبثق', 'Swoolverton', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'https://commons.wikimedia.org/wiki/File:Al_extrusion_blanks.jpg'),
 ('img/sec/steel.jpg', 'صورة قطاع في دليل المصانع والسوق', 'حديد التسليح', 'W.carter', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:A_bunch_of_rebar_up_close.jpg'),
 ('img/sec/metal.jpg', 'صورة قطاع في دليل المصانع والسوق', 'أعمال التجليخ والتشكيل المعدني', 'Airman 1st Class David Owsianka', 'Public domain', '', 'https://commons.wikimedia.org/wiki/File:Sparks_fly_at_metal_tech_150623-F-CB366-073.jpg'),
 ('img/sec/plastic.jpg', 'صورة قطاع في دليل المصانع والسوق', 'حبيبات البلاستيك', 'ISIPLAST S.A de C.V', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Pellet_azul.jpg'),
 ('img/sec/pipes.jpg', 'صورة قطاع في دليل المصانع والسوق', 'أنابيب بلاستيكية', 'Raysonho @ Open Grid Scheduler / Grid Engine', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', 'https://commons.wikimedia.org/wiki/File:StackOfPipes.jpg'),
 ('img/sec/cement.jpg', 'صورة قطاع في دليل المصانع والسوق', 'فرن دوّار في مصنع أسمنت', 'Jb957', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', 'https://commons.wikimedia.org/wiki/File:Cement_kiln_in_Gorazdze_Cement_plant.JPG'),
 ('img/sec/blocks.jpg', 'صورة قطاع في دليل المصانع والسوق', 'بلوك خرساني', 'Pecid2180', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', 'https://commons.wikimedia.org/wiki/File:Close-Up_of_Stacked_Concrete_Blocks_in_Sunlight.jpg'),
 ('img/sec/stone.jpg', 'صورة قطاع في دليل المصانع والسوق', 'طبقات الرخام في محجر', 'Александр Байдуков', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Ruskeala._Marble_scrap_quarry._Production.jpg'),
 ('img/sec/paper.jpg', 'صورة قطاع في دليل المصانع والسوق', 'آلة صناعة الورق', 'Work With Sounds', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:PM-52_Dryer_section.JPG'),
 ('img/sec/cable.jpg', 'صورة قطاع في دليل المصانع والسوق', 'بكرات الكابلات الكهربائية', 'Win Henderson', 'Public domain', '', 'https://commons.wikimedia.org/wiki/File:FEMA_-_44341_-_Reels_of_electrical_line_ready_for_pickup_in_Oklahoma.jpg'),
 ('img/sec/hvac.jpg', 'صورة قطاع في دليل المصانع والسوق', 'وحدات تكييف مركزية على سطح مبنى', 'P199', 'Public domain', '', 'https://commons.wikimedia.org/wiki/File:Rooftop_Packaged_Units.JPG'),
 ('img/sec/furn.jpg', 'صورة قطاع في دليل المصانع والسوق', 'ورشة نجارة', 'Jorge Royan', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'https://commons.wikimedia.org/wiki/File:Paris_-_Carpenter_workshop_-_4980.jpg'),
 ('img/sec/textile.jpg', 'صورة قطاع في دليل المصانع والسوق', 'لفائف الأقمشة', 'Daniel Aufgang', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0', 'https://commons.wikimedia.org/wiki/File:Rolls_of_fabric_of_multiple_colors_(181099191).jpg'),
 ('img/sec/auto.jpg', 'صورة قطاع في دليل المصانع والسوق', 'خط تجميع السيارات', 'User: Anonyme', 'CC BY 2.5', 'https://creativecommons.org/licenses/by/2.5', 'https://commons.wikimedia.org/wiki/File:Hyundai_car_assembly_line.jpg'),
 ('img/sec/recycle.jpg', 'صورة قطاع في دليل المصانع والسوق', 'بالات قوارير بلاستيكية لإعادة التدوير', 'Grendelkhan', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Bales_of_PET_bottles_closeup.jpg'),
 ('img/sec/pharma.jpg', 'صورة قطاع في دليل المصانع والسوق', 'آلة كبس الأقراص الدوائية', 'Robin Müller', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'https://commons.wikimedia.org/wiki/File:Rundl%C3%A4uferpresse_an_der_Uni_T%C3%BCbingen,_in_Betrieb_04.jpg'),
 ('img/sec/agri.jpg', 'صورة قطاع في دليل المصانع والسوق', 'زراعة الخضروات في بيت محمي', 'MENA Water Review', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0', 'https://commons.wikimedia.org/wiki/File:Rows_of_vegetables_in_a_plastic_greenhouse,_Jordan_Valley,_Jordan,_2018.jpg'),
]

def _ph_li(p):
    lic = ('<a href="' + p[5] + '" target="_blank" rel="noopener license">' + p[4] + '</a>') if p[5] else p[4]
    return ('<li><img src="' + p[0] + '" alt="" loading="lazy" width="96" height="54"><div><b>' + p[2] + '</b> <small>(' + p[1] + ')</small><br><span>تصوير:</span> '
            '<bdi>' + p[3] + '</bdi> · <bdi dir="ltr">' + lic + '</bdi> · <a href="' + p[6] + '" target="_blank" rel="noopener">ويكيميديا كومنز ↗</a></div></li>')
LG_BODY['photos'] = '<p>' + 'الصور الحقيقية في المنصة من ويكيميديا كومنز، وكل صورة منها منشورة بترخيص يسمح بإعادة استخدامها تجارياً. ونذكر هنا لكل صورة مصوّرها وترخيصها ورابط الصورة الأصلية كما تشترط تراخيصها.' + '</p><ul class="lg-ph">' + ''.join(_ph_li(p) for p in PHOTOS) + '</ul><p>' + 'عُدّلت الصور بالقص وتغيير المقاس فقط، والصور المنشورة بترخيص CC BY-SA متاحة بعد التعديل بالترخيص نفسه. أما الشعار وصور المساعدين فمن صاحب المنصة.' + '</p>'

def _lg_page():
    cards = ''.join('<a href="#%s" data-lg="%s"><span class="i">%s</span><b>%s</b><small>%s</small></a>' % (k, k, i, t, d) for k, i, t, d in LG)
    side = '<input id="lgQ" type="search" placeholder="ابحث في المركز القانوني…" aria-label="بحث">' + ''.join('<a href="#%s" data-lg="%s"><span class="i">%s</span>%s</a>' % (k, k, i, t) for k, i, t, d in LG)
    arts = ''.join('<article id="%s" data-t="%s"><h2>%s %s</h2><div class="lg-meta"><span>آخر تحديث: 16 نوفمبر 2026</span><span>·</span><span>الإصدار 2.0</span><span class="sp"></span><button type="button" data-copy="%s">🔗 نسخ الرابط</button><button type="button" data-print>🖨️ طباعة / PDF</button></div>%s</article>' % (k, t, i, t, k, LG_BODY[k]) for k, i, t, d in LG)
    return ('''%HERO%
<main class="wrap pbody2" id="top">
<div class="lg-cards">''' + cards + '''</div>
<div class="lg-wrap"><aside class="lg-side" aria-label="أقسام المركز القانوني">''' + side + '''</aside>
<div class="lg-doc" id="lgDoc">''' + arts + '''</div></div>
<div class="lg-help"><div><b>⚖️ لديك استفسار قانوني أو شكوى؟</b><div style="opacity:.85;font-size:.9rem">فريق المنصة يرد خلال يوم عمل واحد.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="contact.html">تواصل مع الفريق</a><a class="btn" href="useful-links.html">📚 المراجع الرسمية</a></div></div>
</main>''')

LG_JS = r'''
var arts = $$("#lgDoc article"), links = $$("[data-lg]");
function show(k) { if (!document.getElementById(k)) k = "status"; arts.forEach(function (a) { a.classList.toggle("on", a.id === k); }); $$(".lg-side a").forEach(function (a) { a.classList.toggle("on", a.dataset.lg === k); }); var t = (document.getElementById(k) || {}).dataset; if (t && t.t) { var tt = t.t + " – المركز القانوني – صنع في عمان"; window.__seoDone = 1; if (window.MIGSEO) MIGSEO(tt); else document.title = tt; } }
links.forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); history.replaceState(null, "", "#" + a.dataset.lg); show(a.dataset.lg); var d = $("#lgDoc"); if (d) window.scrollTo({ top: d.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" }); }); });
window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });
show(location.hash.slice(1) || "status");
$("#lgDoc").addEventListener("click", function (e) {
  var c = e.target.closest("[data-copy]"); if (c) { var u = location.href.split("#")[0] + "#" + c.dataset.copy; try { var pr = navigator.clipboard && navigator.clipboard.writeText(u); if (pr && pr.catch) pr.catch(function () {}); } catch (er) {} if (window.toast) toast("تم نسخ الرابط"); }
  if (e.target.closest("[data-print]")) window.print();
});
var q = $("#lgQ"); if (q) q.addEventListener("input", function () { var v = q.value.trim(); $$("mark.lgm").forEach(function (m) { m.replaceWith(document.createTextNode(m.textContent)); }); arts.forEach(function (a) { a.normalize(); }); if (v.length < 2) return; var hit = null; arts.forEach(function (a) { if (a.textContent.indexOf(v) > -1) { if (!hit) hit = a.id; var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), n, L = []; while ((n = w.nextNode())) if (n.nodeValue.indexOf(v) > -1) L.push(n); L.forEach(function (n) { var i = n.nodeValue.indexOf(v), r = n.splitText(i); r.splitText(v.length); var m = document.createElement("mark"); m.className = "lgm"; m.textContent = r.nodeValue; r.replaceWith(m); }); } }); $$(".lg-side a").forEach(function (a) { var art = document.getElementById(a.dataset.lg); a.style.opacity = art && art.textContent.indexOf(v) > -1 ? "1" : ".45"; }); if (hit) show(hit); });
'''
PAGES['legal'] = ('المركز القانوني – صنع في عمان', 'home', LEGAL_CSS, _lg_page(), LG_JS)
HEROS['legal'] = ('m3.jpg', '<a href="about.html">عن المنصة</a> › المركز القانوني', 'المركز القانوني', 'كل ما يخص الإطار القانوني للمنصة: الشروط والأحكام، والعضوية، والخصوصية، والاسترداد، والمناقصات، والشكاوى، والقوانين المرجعية.', '<a class="btn btn-gold" href="#terms" data-lg="terms">📜 الشروط والأحكام</a><a class="btn btn-line" href="#privacy" data-lg="privacy" style="background:#fff">🔒 سياسة الخصوصية</a>')

# ---------- Official references & useful links ----------
REFS = [
 ('gov', '🏛️ الجهات الصناعية الرئيسية', [
  ('وزارة التجارة والصناعة وترويج الاستثمار', 'www.tejarah.gov.om', 'الجهة المنظمة للتجارة والصناعة في سلطنة عُمان: السجل التجاري والتراخيص الصناعية، والمواصفات والمقاييس، ودعم المنتج الوطني.', 'الترخيص والسجل'),
  ('المؤسسة العامة للمناطق الصناعية (مدائن)', 'www.madayn.om', 'المدن الصناعية في المحافظات (الرسيل، صحار، ريسوت، نزوى، صور، البريمي، سمائل، عبري، ثمريت …) ومنطقة المزيونة الحرة: الأراضي والخدمات للمصانع.', 'المدن الصناعية'),
  ('الهيئة العامة للمناطق الاقتصادية الخاصة والمناطق الحرة', 'opaz.gov.om', 'المنطقة الاقتصادية الخاصة بالدقم والمناطق الحرة في صحار وصلالة: التراخيص والحوافز للمستثمرين الصناعيين.', 'المناطق الاقتصادية والحرة'),
  ('بلدية مسقط', 'www.mm.gov.om', 'تراخيص المنشآت واشتراطاتها في محافظة مسقط.', 'تراخيص المنشأة'),
  ('وزارة الصحة', 'www.moh.gov.om', 'تسجيل الأدوية والمستحضرات والمنتجات الطبية.', 'الدواء والمنتجات الطبية'),
  ('هيئة البيئة', 'www.ea.gov.om', 'الاشتراطات والتصاريح البيئية للمنشآت الصناعية.', 'البيئة'),
 ]),
 ('proc', '📑 المشتريات والمناقصات', [
  ('مجلس المناقصات – بوابة المناقصات الإلكترونية (إسناد)', 'etendering.tenderboard.gov.om', 'تسجيل الموردين والمشاركة في مناقصات الجهات الحكومية وفق قانون المناقصات.', 'المشتريات الحكومية'),
  ('وزارة المالية', 'www.mof.gov.om', 'الإطار المالي للمشتريات الحكومية والموازنة العامة.', 'الإطار المالي'),
  ('شركة تنمية نفط عُمان', 'www.pdo.co.om', 'مشتريات قطاع النفط والغاز وبرامج المحتوى المحلي للموردين.', 'النفط والغاز'),
  ('مجموعة أوكيو', 'www.oq.com', 'مشتريات الطاقة والصناعات التحويلية والبتروكيماويات.', 'الطاقة والبتروكيماويات'),
  ('مجموعة نماء', 'www.nama.om', 'مشتريات قطاع الكهرباء والمياه وتوصيل الخدمات للمنشآت.', 'الكهرباء والمياه'),
 ]),
 ('business', '🏢 التصدير والتمويل والأعمال', [
  ('غرفة تجارة وصناعة عُمان', 'www.chamberoman.om', 'تمثيل القطاع الخاص وشهادات المنشأ والبعثات والمعارض التجارية.', 'شهادات المنشأ'),
  ('جهاز الضرائب', 'taxoman.gov.om', 'التسجيل الضريبي والإقرارات الضريبية للشركات.', 'الضرائب'),
  ('الجمارك – شرطة عُمان السلطانية', 'www.customs.gov.om', 'التخليص الجمركي للاستيراد والتصدير.', 'الشحن والتخليص'),
  ('مجموعة أسياد', 'www.asyad.om', 'الموانئ والخدمات اللوجستية والشحن لصادرات المصانع.', 'الموانئ واللوجستيات'),
  ('بورصة مسقط', 'www.msx.om', 'أسعار أسهم الشركات المدرجة ومنها الشركات الصناعية.', 'السوق المالية'),
  ('بوابة عُمان الحكومية', 'www.oman.om', 'دليل موحّد للخدمات الحكومية وخطوات تأسيس النشاط.', 'خدمات موحدة'),
 ]),
 ('hr', '👷 الموارد البشرية والخدمات', [
  ('وزارة العمل', 'www.mol.gov.om', 'تصاريح العمل وعقود العاملين والتوظيف في القطاع الخاص.', 'شؤون العاملين'),
  ('المركز الوطني للإحصاء والمعلومات', 'www.ncsi.gov.om', 'الإحصاءات الوطنية للإنتاج والتجارة الخارجية والأسعار لدراسة السوق.', 'دراسات السوق'),
 ]),
 ('gcc', '🌍 الجهات الصناعية الخليجية', [
  ('الأمانة العامة لمجلس التعاون لدول الخليج العربية', 'gcc-sg.org', 'السوق الخليجية المشتركة والاتحاد الجمركي ومعاملة المنتج الوطني الخليجي.', 'السوق الخليجية'),
  ('اتحاد الصناعات لدول مجلس التعاون الخليجي', 'fgccci.org', 'المظلة الخليجية للصناعيين التي تعمل المنصة تحتها.', 'المظلة الخليجية'),
  ('منظمة الخليج للاستشارات الصناعية (جويك)', 'goic.org.qa', 'قواعد بيانات الصناعة الخليجية والدراسات القطاعية والفرص الاستثمارية.', 'بيانات صناعية'),
  ('هيئة التقييس لدول مجلس التعاون', 'gso.org.sa', 'المواصفات الخليجية الموحدة وعلامة المطابقة الخليجية (G).', 'دخول أسواق الخليج'),
  ('مركز التحكيم التجاري لدول مجلس التعاون', 'gcccac.org', 'التحكيم في النزاعات التجارية بين المنشآت الخليجية.', 'تسوية النزاعات'),
  ('السعودية – وزارة الصناعة والثروة المعدنية', 'mim.gov.sa', 'الترخيص الصناعي وفرص التوريد في السوق السعودية.', 'سوق السعودية'),
  ('الإمارات – وزارة الصناعة والتكنولوجيا المتقدمة', 'moiat.gov.ae', 'التراخيص الصناعية والمواصفات في دولة الإمارات العربية المتحدة.', 'سوق الإمارات'),
  ('الكويت – الهيئة العامة للصناعة', 'pai.gov.kw', 'التراخيص والقسائم الصناعية وتسجيل المنتج الوطني في الكويت.', 'سوق الكويت'),
  ('قطر – وزارة التجارة والصناعة', 'moci.gov.qa', 'السجلات والتراخيص الصناعية في دولة قطر.', 'سوق قطر'),
  ('البحرين – وزارة الصناعة والتجارة', 'moic.gov.bh', 'السجلات والتراخيص الصناعية في مملكة البحرين.', 'سوق البحرين'),
 ]),
]

REFS_CSS = COMMON_CSS + '''
.rf-top { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
.rf-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.rf-tabs button { border: 1px solid var(--line); background: var(--surface); border-radius: 99px; padding: 7px 14px; font: inherit; font-weight: 700; font-size: .88rem; cursor: pointer; color: var(--fg); }
.rf-tabs button.on { background: var(--green); border-color: var(--green); color: #fff; }
.rf-top input { border: 1px solid var(--line); border-radius: 99px; padding: 9px 16px; font: inherit; min-width: 240px; }
.rf-sec h2 { font-size: 1.15rem; margin: 6px 0 12px; }
.rf-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
.rf-c { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 8px; transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
.rf-c:hover { transform: translateY(-3px); border-color: var(--green); box-shadow: 0 14px 26px -20px rgba(0,0,0,.45); }
.rf-c .h { display: flex; gap: 10px; align-items: center; }
.rf-c .lg { width: 42px; height: 42px; border-radius: 12px; background: var(--green-soft); color: var(--green); display: grid; place-items: center; font-weight: 900; flex: none; font-size: 1rem; }
.rf-c b { font-size: .97rem; line-height: 1.5; }
.rf-c .d { color: var(--muted); font-size: .76rem; direction: ltr; text-align: right; display: block; overflow-wrap: anywhere; }
.rf-c p { margin: 0; font-size: .9rem; line-height: 1.8; }
.rf-c p::before { content: "أهميتها لمصنعك: "; color: var(--green); font-weight: 800; }
html[lang="en"] .rf-c p::before { content: "Why it matters to your factory: "; }
.rf-c .lg .le, html[lang="en"] .rf-c .lg .la { display: none; } html[lang="en"] .rf-c .lg .le { display: inline; }
.rf-c .f { display: flex; justify-content: space-between; align-items: center; margin-top: auto; gap: 8px; }
.rf-c .tag { background: #FDECEE; color: #A30F1F; border-radius: 99px; padding: 2px 10px; font-size: .76rem; font-weight: 700; }
.rf-c .go { font-weight: 800; font-size: .85rem; color: var(--green); }
.rf-steps { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; counter-reset: s; }
.rf-steps div { position: relative; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; font-size: .9rem; line-height: 1.8; counter-increment: s; display: flex; flex-direction: column; transition: transform .2s ease, box-shadow .2s ease; }
.rf-steps div:hover { transform: translateY(-3px); box-shadow: 0 14px 26px -20px rgba(0,0,0,.45); }
.rf-steps .rf-si { display: block; aspect-ratio: 16/9; max-width: 100%; background-size: cover; background-position: center; }
.rf-steps div p { margin: 0; padding: 12px 14px 14px; }
.rf-steps div::before { content: counter(s); display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--green); color: #fff; font-weight: 900;   position: absolute; top: 10px; inset-inline-start: 10px; box-shadow: 0 0 0 3px #fff; }
.rf-disc { font-size: .84rem; color: var(--muted); background: var(--surface); border: 1px dashed var(--line); border-radius: 12px; padding: 12px 14px; }
'''

def _rf_initial(n, d):
    # the badge letter: the name's first letter in Arabic, its English name's first letter in English (dictionary data/i18n-en.js;
    # without an entry, the site's domain)
    import json as _j
    global _RF_EN
    if '_RF_EN' not in globals():
        try:
            _t = open(B + 'data/i18n-en.js', encoding='utf-8').read().split('\n', 1)[1]
            _RF_EN = _j.loads(_t[_t.index('=') + 1:].strip().rstrip(';'))
        except Exception:
            _RF_EN = {}
    en = _RF_EN.get(n) or ''
    en = re.sub(r'^(The|the)\s+', '', en) if en else d.split('.')[0]
    en = next((c for c in en if c.isalnum()), '')
    return '<span class="la">%s</span><span class="le">%s</span>' % (n.replace('ال', '', 1)[:1], en.upper())

def _refs_page():
    tabs = '<button type="button" class="on" data-rf="">الكل</button>' + ''.join('<button type="button" data-rf="%s">%s</button>' % (k, t) for k, t, _ in REFS)
    secs = ''
    for k, t, items in REFS:
        cards = ''.join('<a class="rf-c" href="https://%s/" target="_blank" rel="noopener"><span class="h"><span class="lg" aria-hidden="true" translate="no">%s</span><span><b>%s</b><span class="d">%s</span></span></span><p>%s</p><span class="f"><span class="tag">%s</span><span class="go">زيارة الموقع ↗</span></span></a>' % (d, _rf_initial(n, d), n, d, w, tag) for n, d, w, tag in items)
        secs += '<section class="rf-sec" data-sec="%s"><h2>%s <small class="muted" style="font-size:.8rem">(%d)</small></h2><div class="rf-grid">%s</div></section>' % (k, t, len(items), cards)
    total = sum(len(i) for _, _, i in REFS)
    _SIMG = ['img/rg-MCT.jpg', 'img/step-land.jpg', 'img/e0.jpg', 'img/rg-BTN.jpg', 'img/e1.jpg', 'img/rg-WUS.jpg', 'img/m3.jpg', 'img/og-cover.jpg']
    steps = ''.join('<div><span class="rf-si" style="background-image:url(%s)"></span><p>%s</p></div>' % (_SIMG[i % len(_SIMG)], s) for i, s in enumerate(['السجل التجاري من <b>وزارة التجارة والصناعة وترويج الاستثمار</b>، أو الترخيص من <b>الهيئة العامة للمناطق الاقتصادية الخاصة والمناطق الحرة</b> لمنشآت الدقم والمناطق الحرة.', 'الأرض الصناعية في إحدى <b>المدن الصناعية</b> التي تديرها مدائن، أو في المنطقة الاقتصادية الخاصة بالدقم أو المناطق الحرة في صحار وصلالة والمزيونة.', 'الترخيص الصناعي لدى <b>وزارة التجارة والصناعة وترويج الاستثمار</b> للاستفادة من برامج دعم المنتج الوطني.', 'تراخيص البلدية والموافقات البيئية من <b>هيئة البيئة</b> وشهادات السلامة من الجهات المختصة.', 'شهادات مطابقة المنتجات للمواصفات القياسية العمانية والخليجية حيث تلزم.', 'التسجيل لدى <b>جهاز الضرائب</b>، والتسجيل الجمركي لدى <b>الجمارك</b>.', 'التسجيل كمورد في <b>بوابة إسناد</b> لمجلس المناقصات وبوابات موردي الجهات الحكومية وشبه الحكومية.', 'التسجيل في <b>منصة صنع في عمان</b> لتصلك الطلبات الفعلية.']))
    return ('''%HERO%
<main class="wrap pbody2" id="top">
<div class="rf-top"><div class="rf-tabs" id="rfTabs">''' + tabs + '''</div><input id="rfQ" type="search" placeholder="ابحث عن جهة أو خدمة…" aria-label="بحث"></div>
<div id="rfAll">''' + secs + '''</div>
<p class="muted" id="rfEmpty" hidden>لا توجد نتائج مطابقة.</p>
<section class="rf-sec"><h2>🧭 رحلة المصنع مع الجهات الرسمية</h2><div class="rf-steps">''' + steps + '''</div></section>
<div class="rf-disc">ℹ️ الروابط تؤدي إلى المواقع الرسمية للجهات (''' + str(total) + ''' جهة)، وذكرها للإرشاد ولا يعني شراكة مع المنصة. منصة صنع في عمان لا تقدّم تمويلاً. للاطلاع على الإطار القانوني راجع <a href="legal.html">المركز القانوني</a>.</div>
</main>''')

REFS_JS = r'''
var cur = "";
function apply() { var q = ($("#rfQ").value || "").trim(), any = 0; $$(".rf-sec[data-sec]").forEach(function (s) { var n = 0; Array.prototype.forEach.call(s.querySelectorAll(".rf-c"), function (c) { var ok = !q || c.textContent.indexOf(q) > -1; c.style.display = ok ? "" : "none"; if (ok) n++; }); var show = (!cur || s.dataset.sec === cur) && n > 0; s.style.display = show ? "" : "none"; if (show) any++; }); $("#rfEmpty").hidden = !!any; }
$("#rfTabs").addEventListener("click", function (e) { var b = e.target.closest("[data-rf]"); if (!b) return; cur = b.dataset.rf; $$("#rfTabs button").forEach(function (x) { x.classList.toggle("on", x === b); }); history.replaceState(null, "", cur ? "#" + cur : location.pathname); apply(); });
$("#rfQ").addEventListener("input", apply);
function fromHash() { var h = location.hash.slice(1), b = h && document.querySelector('[data-rf="' + h + '"]'); if (b) { b.click(); var t = $("#rfTabs"); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" }); } }
window.addEventListener("hashchange", fromHash); fromHash();
'''
PAGES['useful-links'] = ('المراجع الرسمية ومواقع تهمك – صنع في عمان', 'home', REFS_CSS, _refs_page(), REFS_JS)
HEROS['useful-links'] = ('m4.jpg', '<a href="about.html">عن المنصة</a> › المراجع الرسمية ومواقع تهمك', 'المراجع الرسمية ومواقع تهمك', 'دليل الجهات الرسمية المرتبطة بالقطاع الصناعي في سلطنة عُمان ودول الخليج، مع أهمية كل جهة لمصنعك وما تقدّمه من خدمات.', '<a class="btn btn-gold" href="#gov" data-jump="gov">🏛️ الجهات الصناعية</a><a class="btn btn-line" style="background:#fff" href="legal.html">⚖️ المركز القانوني</a>')
