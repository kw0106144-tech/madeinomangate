/* The OFFICIAL company e-mail addresses of directory companies that are NOT registered on the platform (owner decision 2026-11-28):
   such a company may receive ONLY the short notice of a matching buyer request (its title, sector, governorate and closing date — never the
   buyer, a contact, a quantity or a value) with the registration link and a stop link, one per request, under a daily cap
   (functions/_lib/rfq-route.js). The full request goes only to registered members.

   The list is GENERATED from data/factories.js by tools/dir_contacts.py (python3 -I tools/dir_contacts.py; --check says whether it is
   current; a test compares the two): every directory row whose official_email is a generic mailbox the company publishes ITSELF on its
   own website, with official_email_src = that https page. The same official address is shown on the company's public profile
   (company.html#x-<slug>, owner decision 2026-11-28: official company contacts of directory profiles are public; a person's name,
   mobile or e-mail never). An entry has the shape:
     { name: "<the company's name as in the directory>", email: "info@<its domain>", website: "<its domain>",
       source_url: "https://<its domain>/<the page that shows the address>", sector: "<sector>", products: "<products, comma separated>",
       governorate: "<MCT|DHO|MUS|BUR|DAK|BTN|BTS|SHS|SHN|DHA|WUS>" }
   officialEmail() refuses anything else: a person's address (only a generic mailbox such as info@, sales@, contact@, enquiries@ …),
   a free mail provider (gmail, hotmail, outlook, yahoo …), or an address whose domain is not the company's own website domain.
   Every address was read on the company's own page named in source_url (2026-11-28); nothing is guessed. */
export const DIRECTORY_CONTACTS = Object.freeze([
  {"name": "Oman India Fertiliser Company (OMIFCO)", "name_ar": "الشركة العمانية الهندية للسماد (أوميفكو)", "email": "info@omifco.com", "website": "omifco.com", "source_url": "https://www.omifco.com/", "sector": "الأسمدة والكيماويات الزراعية", "products": "الأمونيا, اليوريا", "governorate": "SHS"},
  {"name": "AL-REHWAN UNITED L.L.C", "name_ar": "شركة الرهوان المتحدة ش.م.م", "email": "sales@alrehwan.com", "website": "alrehwan.com", "source_url": "https://www.alrehwan.com/", "sector": "الأثاث والأخشاب", "products": "المباني الخشبية سابقة التجهيز", "governorate": "DAK"},
  {"name": "Biyaq Oilfield Services", "name_ar": "بياق لخدمات حقول النفط ش م م", "email": "info@biyaq.com", "website": "biyaq.com", "source_url": "https://www.biyaq.com/", "sector": "البتروكيماويات والبلاستيك الخام", "products": "الكيماويات العضوية الأساسية", "governorate": "DAK"},
  {"name": "Nada Industrial LLC", "name_ar": "ندى الصناعية ش. م. م", "email": "info@nadaindustrial.com", "website": "nadaindustrial.com", "source_url": "https://www.nadaindustrial.com/", "sector": "البلاستيك والتغليف", "products": "منتجات خاصة بالتعبئة والتغليف", "governorate": "DAK"},
  {"name": "Oman Blending Services L.L.C", "name_ar": "عمان لخدمات المزج ش م م", "email": "info@omanblending.com", "website": "omanblending.com", "source_url": "https://www.omanblending.com/", "sector": "البتروكيماويات والبلاستيك الخام", "products": "الكيماويات العضوية الأساسية", "governorate": "DAK"},
  {"name": "PUTZ WERK.L.L.C", "name_ar": "مصنع الجص ش م م", "email": "info@putzwerk.om", "website": "putzwerk.om", "source_url": "https://www.putzwerk.om/", "sector": "الخرسانة الجاهزة والمنتجات الخرسانية", "products": "خرسانة جاهزة الخلط", "governorate": "DAK"},
  {"name": "Al Hilal Fiber & Acrylic Industry LLC", "name_ar": "الهلال لصناعة الفايبر والأكريلك ش م م", "email": "info@hilalgroup.com", "website": "hilalgroup.com", "source_url": "https://www.hilalgroup.com/", "sector": "البلاستيك والتغليف", "products": "مغاطس ،احواض ،مرشات)دوش", "governorate": "MCT"},
  {"name": "Al Kharusi International LLC", "name_ar": "الخروصي الدولية ش م م", "email": "sales@alkharusi.com", "website": "alkharusi.com", "source_url": "https://www.alkharusi.com/", "sector": "الزجاج", "products": "الأصناف الزجاجية المستخدمة في الإنشاءات، صنع زجاج المصابيح الكهربائية وكريستال النجف، صنع ", "governorate": "MCT"},
  {"name": "Oasis Water Company SAOC", "name_ar": "شركة مياه الواحة ش م ع م", "email": "info@omanoasis.com", "website": "omanoasis.com", "source_url": "https://www.omanoasis.com/", "sector": "البتروكيماويات والبلاستيك الخام", "products": "البلاستيك", "governorate": "MCT"},
  {"name": "Voltamp Transformers Oman SAOC", "name_ar": "شركة فولتامب العمانية للمحولات ش م ع م", "email": "sales@voltampoman.com", "website": "voltampoman.com", "source_url": "https://www.voltampoman.com/", "sector": "الكابلات والمعدات الكهربائية", "products": "محولت كهربائيه اخرى", "governorate": "MCT"},
  {"name": "AL Thail Metal Recycling", "name_ar": "الثيل لتدوير المعادن", "email": "info@althailoman.com", "website": "althailoman.com", "source_url": "https://althailoman.com/", "sector": "الألمنيوم والمعادن غير الحديدية", "products": "صهر ودرفلة وسحب وتنقية المعادن غير الحديدية الخام", "governorate": "BTN"},
  {"name": "AL ZAWAWI INFRAESTRUCTURA S.P.C", "name_ar": "الزواوي للبنية التحتية ش.ش.و", "email": "info@zawawiinfra.com", "website": "zawawiinfra.com", "source_url": "https://www.zawawiinfra.com/", "sector": "النفط والغاز والوقود", "products": "أنواع من الإسفلت أو من مواد مماثلة", "governorate": "BTN"},
  {"name": "Cedar Fasteners", "name_ar": "مرابط سيدار", "email": "contact@cedarfasteners.com", "website": "cedarfasteners.com", "source_url": "https://cedarfasteners.com/", "sector": "المعادن والتصنيع الهندسي", "products": "مشابك تثبيت معدنية", "governorate": "BTN"},
  {"name": "First Filter L.L.C", "name_ar": "الأول للفلاتر ش.م.م", "email": "sales@firstfilterinc.com", "website": "firstfilterinc.com", "source_url": "https://www.firstfilterinc.com/", "sector": "الأنابيب والعزل", "products": "الأنابيب والمواسير ومستلزمات الأنابيب والأشكال المجوفة من الحديد والصلب", "governorate": "BTN"},
  {"name": "MAJEES TECHNICAL SERVICES LLC", "name_ar": "مجيس للخدمات الفنية ش م م", "email": "info@majeestech.com", "website": "majeestech.com", "source_url": "https://www.majeestech.com/", "sector": "النفط والغاز والوقود", "products": "الإنشاءات الفولاذية سابقة الصنع لوحدات المصافي والتكرير والمنشآت الصناعية", "governorate": "BTN"},
  {"name": "National Carpet Factory S.A.O.G", "name_ar": "مصنع السجاد الوطني ش.م.ع.م", "email": "info@nationalcarpetfactory.com", "website": "nationalcarpetfactory.com", "source_url": "https://www.nationalcarpetfactory.com/", "sector": "الملابس والمنسوجات", "products": "البطانيات وسجاد الصلاة والسفر", "governorate": "BTN"},
  {"name": "Oman Fasteners Company L.L.C.", "name_ar": "شركة المرابط العمانية ش.م.م.", "email": "sales@omanfasteners.com", "website": "omanfasteners.com", "source_url": "https://www.omanfasteners.com/", "sector": "المعادن والتصنيع الهندسي", "products": "معالجة وطلي المعادن", "governorate": "BTN"},
  {"name": "OMAR MOHAMED ALI BAWAIN TRADING Co.", "name_ar": "شركة عمر بن محمد علي باعوين للتجارة", "email": "sales@omartrad.com", "website": "omartrad.com", "source_url": "https://www.omartrad.com/", "sector": "الأثاث والأخشاب", "products": "علب التعبئة والصناديق والاسطوانات وأوعية الشحن الأخرى ومستلزمات التغليف المشابهة المصنوعة ", "governorate": "BTN"},
  {"name": "Power Economy Oman L.L.C", "name_ar": "العمانية للطاقة الاقتصادية ش.م.م", "email": "sales@powereconomy.net", "website": "powereconomy.net", "source_url": "https://www.powereconomy.net/", "sector": "الكابلات والمعدات الكهربائية", "products": "لوحات مفاتيح الكهرباء", "governorate": "BTN"},
  {"name": "Shamal Plastic Industries LLC", "name_ar": "الشمال للصناعات البلاستيكية ش.م.م", "email": "info@shamalplastics.com", "website": "shamalplastics.com", "source_url": "https://www.shamalplastics.com/", "sector": "الأنابيب والعزل", "products": "منتجات من اللدائن", "governorate": "BTN"},
  {"name": "Sheida INDUSTRIES LLC", "name_ar": "شيده للصناعات ش م م", "email": "info@sheidasolar.com", "website": "sheidasolar.com", "source_url": "https://sheidasolar.com/", "sector": "الكابلات والمعدات الكهربائية", "products": "الواح الطاقة الشمسية", "governorate": "BTN"},
  {"name": "Sohar Poultry Company S.A.O.G", "name_ar": "شركة صحار للدواجن ش.م.ع.ع", "email": "info@soharpoultry.com", "website": "soharpoultry.com", "source_url": "https://www.soharpoultry.com/", "sector": "الزراعة والأعلاف", "products": "أعلاف للحيوانات", "governorate": "BTN"},
  {"name": "Sohar Precast & Cont. Co.", "name_ar": "شركة صحار للأنظمة الخرسانية", "email": "info@soharprecast.com", "website": "soharprecast.com", "source_url": "https://www.soharprecast.com/", "sector": "الخرسانة الجاهزة والمنتجات الخرسانية", "products": "خلطات الخرسانة او الملط", "governorate": "BTN"},
  {"name": "Synergies Castings LLC", "name_ar": "المسبوكات المترابطة ش م م", "email": "info@synergies-oman.com", "website": "synergies-oman.com", "source_url": "https://www.synergies-oman.com/", "sector": "الألمنيوم والمعادن غير الحديدية", "products": "سبك المعادن غير الحديدية", "governorate": "BTN"},
  {"name": "Al-Jadyani Trad.co", "name_ar": "شركة الجدياني للتجارة", "email": "info@jadyanigroup.com", "website": "jadyanigroup.com", "source_url": "https://www.jadyanigroup.com/", "sector": "الأسماك والمنتجات البحرية", "products": "غيرها من أسماك محضرة أو محفوظة", "governorate": "DHO"},
  {"name": "Gulf Tech Electric Co. L.L.C", "name_ar": "شركة الخليج للتقنية والكهرباء ش.م.م", "email": "info@gulftechgroup.com", "website": "gulftechgroup.com", "source_url": "https://www.gulftechgroup.com/", "sector": "الألياف الزجاجية والمواد المركبة", "products": "منتجات الفايبرجلاس", "governorate": "DHO"},
  {"name": "Peace Land Trade & Cont. Co. L.L.C", "name_ar": "شركة بلاد السلام للتجارة والمقاولات ش.م.م", "email": "contact@peacelandenergy.com", "website": "peacelandenergy.com", "source_url": "https://www.peacelandenergy.com/", "sector": "الحديد والصلب", "products": "منتجات من الحديد أو من الصلب والفولاذ", "governorate": "DHO"},
  {"name": "Enroil Blending services & Allied products LLC", "name_ar": "شركة إنرويل لخدمات المزج والمنتجات الداعمة ش م م", "email": "info@enroil.com", "website": "enroil.com", "source_url": "https://www.enroil.com/", "sector": "البتروكيماويات والبلاستيك الخام", "products": "الكيماويات العضوية الأساسية", "governorate": "DAK"},
  {"name": "Sea Pride", "name_ar": "فخر البحار ش.م.م", "email": "info@seapridellc.com", "website": "seapridellc.com", "source_url": "https://www.seapridellc.com/", "sector": "الأسماك والمنتجات البحرية", "products": "حفظ الأسماك والمنتجات السمكية والأحياء المائية الأخرى عن طريق التبريد أو التجميد", "governorate": "SHS"},
  {"name": "Al Arabi Factory for Paints L.L.C", "name_ar": "المصنع العربي للأصباغ ش. م.م.", "email": "hello@arabicpaints.com", "website": "arabicpaints.com", "source_url": "https://www.arabicpaints.com/", "sector": "الدهانات والكيماويات الإنشائية", "products": "الدهانات", "governorate": "BUR"},
  {"name": "Canroyal Oil Lubricants Limited Partnership", "name_ar": "العبوه الملكية لزيوت التشحيم/ توصية", "email": "info@canroyallubricant.com", "website": "canroyallubricant.com", "source_url": "https://www.canroyallubricant.com/", "sector": "النفط والغاز والوقود", "products": "زيوت التشحيم", "governorate": "BUR"}
]);

export const GENERIC_MAILBOXES = Object.freeze(["info", "sales", "contact", "contactus", "contact-us", "enquiry", "enquiries", "inquiry", "inquiries",
  "office", "export", "exports", "marketing", "procurement", "purchasing", "business", "bd", "trade", "orders", "order", "customerservice",
  "customer.service", "customercare", "cs", "support", "hello", "mail", "admin", "reception", "general", "uae", "dubai", "abudhabi", "sharjah"]);
const FREE = /(^|\.)(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|mail|yandex|zoho|emirates\.net|omantel\.net)\.[a-z.]+$/i;
const EMAIL_RX = /^([a-z0-9][a-z0-9._-]{0,40})@([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9-]{1,63})+)$/;
export const domainOf = w => String(w || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\d*\./, "").split(/[/?#:]/)[0];

/* → the lower-case address when it is a company's official generic mailbox on its own domain, else "" */
export function officialEmail(entry) {
  const e = String((entry && entry.email) || "").trim().toLowerCase(), m = EMAIL_RX.exec(e);
  if (!m || !GENERIC_MAILBOXES.includes(m[1]) || FREE.test(m[2])) return "";
  const site = domainOf(entry.website || entry.source_url);
  if (!site || !(m[2] === site || m[2].endsWith("." + site) || site.endsWith("." + m[2]))) return "";
  if (!/^https:\/\//i.test(String(entry.source_url || "")) || domainOf(entry.source_url) !== site && !domainOf(entry.source_url).endsWith("." + site)) return "";
  return e;
}
/* the usable entries (tests pass their own list) */
export function directoryContacts(list = DIRECTORY_CONTACTS) {
  const out = [], seen = new Set();
  for (const x of list || []) { const email = officialEmail(x); if (email && !seen.has(email) && String(x.name || "").trim()) { seen.add(email); out.push({ ...x, email }); } }
  return out;
}
