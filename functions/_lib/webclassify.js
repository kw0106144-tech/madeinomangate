/* Reem's web hunt: the PURE rules (port of madeinegyptgate worker/src/web-classify.js, without its lookup-terms synonym groups).
   What a web page is for a SELLER — an official tender, a buyer's RFQ, a company that could buy, a list of such companies, a new project
   that will need the product, news — or nothing (a competitor, a job ad, a shop, a reference page); whether it is about the seller's
   product at all; the product's names for the search templates. No I/O, no LLM, deterministic. Used by websearch.js and webhunt.js.
   - Words are matched on wnorm() text by their light stems (formsOf: an Arabic word without one attached و/ف/ب/ل/ك, the article and one
     plural / feminine ending; an English word without its plural), so «مناقصات» = «مناقصة» and "rollers" = "roller".
   - Rules, in order (the first that fits wins): a reference page → other · a job ad → other · an AWARD → news (official on a portal /
     an entity site) · an official procurement PORTAL → rfq or tender, official · an ENTITY site with tender / buyer-RFQ words → official ·
     a B2B marketplace: a buy-request path → rfq, any other page → other (a product listing) · a COMPETITOR (the product next to a maker
     word, or quote / sales buttons on a page that names the product, with no buyer-side marker) → other · a tender AGGREGATOR → tender
     (not official) · buyer RFQ words → rfq · tender words → tender · project words → project · a news site / path → news · a buyers'
     query: the industry (or, for importers, the product) on a list page → buyer_list, on one company's page → buyer · else other.
   - Relevance: the product's list items are alternatives («ألمنيوم، زجاج»); inside one item, one word → it must be named, two or more →
     the head word (the first in Arabic, the last in English: "rubber rollers") and one more. Generic and service words never count.
   - Personal links never come back: personal profiles (LinkedIn other than company pages, Facebook, Instagram, X, TikTok, WhatsApp /
     Telegram links), a link whose path holds an e-mail address or a phone number (dropped), or whose query string does (cut). */

/* ---------------- text ---------------- */
export function wnorm(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/[ً-ْٰـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
const AR_WORD = /[؀-ۿ]/;
/* words whose «ال» is their own («ألمنيوم», «ألواح», «ألبان», «إلكترونيات»): never cut (worker/src/text.js STEM_KEEP_AL) */
const KEEP_AL = new Set(["الواح", "البان", "الياف", "العاب", "الوان", "الماس", "المانيا", "الماني", "المان", "اليات", "البسه"]);
const KEEP_AL_START = ["الكترون", "الومنيوم", "المونيوم", "الومينيوم", "المنيوم", "الوميتال"];
const keepsAl = w => KEEP_AL.has(w) || KEEP_AL_START.some(k => w.startsWith(k));
/* the light stem of one normalised word */
export function stemW(w) {
  w = String(w || "");
  if (!w) return w;
  if (/^[0-9]+$/.test(w)) return w;
  if (!AR_WORD.test(w)) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 4 && /(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /[^s]s$/.test(w)) return w.slice(0, -1);
    return w;
  }
  let x = w;
  if (x.length > 4 && /^(و|ف|ب|ل|ك)(ال|لل)/.test(x)) x = x.slice(1);
  if (!keepsAl(x)) {
    if (x.length > 4 && /^لل/.test(x)) x = x.slice(2);
    else if (x.length > 4 && /^ال/.test(x)) x = x.slice(2);
  }
  if (keepsAl(x)) return x;
  for (const s of ["يات", "ات", "ين", "ون", "يه", "ه"]) if (x.length - s.length >= 3 && x.endsWith(s)) { x = x.slice(0, -s.length); break; }
  return x;
}
/* the forms one word of a page may match by: the word, its stem, and its stem without one attached و/ف/ب/ل/ك */
export function formsOf(w) {
  const s = new Set([w, stemW(w)]);
  if (AR_WORD.test(w) && w.length > 3 && /^(و|ف|ب|ل|ك)/.test(w)) s.add(stemW(w.slice(1)));
  return s;
}
/* false friends of a product's words: a match inside them never counts */
const FALSE_FRIENDS = new RegExp("(?:^| )(?:roller shutters?|roller doors?|roller blinds?|roller coasters?|roller skates?|roller skating|road rollers?|paint rollers?"
  + "|steam rollers?|high rollers?|roller derby|cylinder heads?|cylinder locks?|رولر كوستر|رولر شتر|ابواب رولر|باب رولر)(?= |$)", "gu");
/* a text → [{w, f: Set of forms}] */
export function textOf(s) {
  const t = (" " + wnorm(s) + " ").replace(FALSE_FRIENDS, " ");
  return t.split(" ").filter(Boolean).map(w => ({ w, f: formsOf(w) }));
}

/* ---------------- hosts ---------------- */
export const bareHost = h => String(h || "").toLowerCase().replace(/^www\d{0,2}\./, "").replace(/\.$/, "");
/* exact host or a subdomain, on a dot boundary ("evilungm.org" is not ungm.org) */
export const onHost = (host, list) => { const h = bareHost(host); return !!h && list.some(p => h === p || h.endsWith("." + p)); };
/* official procurement portals — pages there are notices */
export const PORTALS = Object.freeze(["etenders.gov.eg", "tenders.etimad.sa", "etimad.sa", "esupply.dubai.gov.ae", "adgpg.gov.ae", "etendering.tenderboard.gov.om", "tenderboard.gov.om",
  "monaqasat.mof.gov.qa", "capt.gov.kw", "tenderboard.gov.bh", "joneps.gov.jo", "tuneps.tn", "marchespublics.gov.ma", "marchespublics.mf.gov.dz", "tenders.go.ke", "etenders.gov.za",
  "ghaneps.gov.gh", "tenders.ppa.gov.gh", "gpp.ppda.go.ug", "egp.ppa.gov.et", "nest.go.tz", "umucyo.gov.rw", "marchespublics.sn", "marchespublics.ci", "bpp.gov.ng",
  "epms.ppra.gov.pk", "eprocure.gov.bd", "eprocure.gov.in", "bidplus.gem.gov.in", "ekapv2.kik.gov.tr", "ekap.kik.gov.tr", "ccgp.gov.cn", "ted.europa.eu",
  "find-tender.service.gov.uk", "contractsfinder.service.gov.uk", "boamp.fr", "contrataciondelsectorpublico.gob.es", "ungm.org", "procurement-notices.undp.org",
  "esourcing.unops.org", "ecepp.ebrd.com", "spse.inaproc.id", "myprocurement.treasury.gov.my", "muasamcong.mpi.gov.vn", "nocopo.bpp.gov.ng"]);
/* public bodies and banks whose sites also publish news: official only with tender / buyer-RFQ words */
export const ENTITIES = Object.freeze(["worldbank.org", "isdb.org", "afdb.org", "unicef.org", "wfp.org", "arabfund.org", "ebrd.com", "aiib.org", "adb.org", "jica.go.jp", "jetro.go.jp",
  "ec.europa.eu", "service.bund.de", "ppda.go.ug", "noc.ly", "dewa.gov.ae", "modon.gov.sa", "sczone.eg", "gafi.gov.eg"]);
/* tender aggregators: tender pages, not official, usually a paywalled teaser */
export const AGGREGATORS = Object.freeze(["tendersinfo.com", "globaltenders.com", "tendersontime.com", "biddetail.com", "dgmarket.com", "tenderimpulse.com", "tendersglobal.net", "tender247.com"]);
/* business directories: a company page = one company, a search / category page = a list */
export const DIRECTORIES = Object.freeze(["kompass.com", "europages.com", "europages.co.uk", "dnb.com", "opencorporates.com", "zoominfo.com", "crunchbase.com",
  "yellowpages-uae.com", "yellowpages.ae", "daleeli.com", "yellowpages.com.eg", "dalil.com"]);
/* B2B marketplaces and shops: a product listing is a seller (a competitor); a buy-request path is a buyer's RFQ */
export const MARKETS_B2B = Object.freeze(["alibaba.com", "made-in-china.com", "indiamart.com", "tradeindia.com", "exportersindia.com", "ec21.com", "ecplaza.net", "globalsources.com",
  "tradekey.com", "go4worldbusiness.com", "dhgate.com", "aliexpress.com", "amazon.com", "amazon.ae", "amazon.sa", "amazon.eg", "noon.com", "dubizzle.com", "opensooq.com", "ebay.com",
  "eworldtrade.com"]);
const BUY_PATH = /(^|\/)(rfq|rfqs|buy-?leads?|buying-?leads?|buyoffers?|buy-?offers?|buy_leads?|buyers?|buy-?requests?|buying-?requests?|purchase-?requests?|sourcing-?requests?|buy-?requirements?)(\/|-|_|\.|$)|\/buy-/i;
/* news sites (regional business press) */
export const NEWS = Object.freeze(["gulfnews.com", "khaleejtimes.com", "thenationalnews.com", "wam.ae", "albayan.ae", "alkhaleej.ae", "alittihad.ae", "emaratalyoum.com", "arabianbusiness.com",
  "gulfbusiness.com", "zawya.com", "argaam.com", "aleqt.com", "reuters.com", "meed.com", "constructionweekonline.com", "bigprojectme.com", "cbnme.com", "globalconstructionreview.com",
  "alarabiya.net", "aawsat.com", "skynewsarabia.com", "bbc.com", "cnbcarabia.com", "asharqbusiness.com", "economymiddleeast.com", "theafricareport.com", "bloomberg.com", "ft.com",
  "youm7.com", "masrawy.com", "ahram.org.eg", "enterprise.press"]);
const NEWS_PATH = /\/(news|article|articles|story|stories|akhbar|press-releases?|blog|details)(\/|$)/i;
/* reference pages: never a lead */
const REFERENCE = Object.freeze(["wikipedia.org", "wikimedia.org", "wiktionary.org", "britannica.com", "youtube.com", "youtu.be", "quora.com", "reddit.com", "scribd.com", "slideshare.net"]);
/* personal profiles and chat links: never returned. LinkedIn keeps its company pages */
const SOCIAL = Object.freeze(["facebook.com", "fb.com", "fb.me", "instagram.com", "x.com", "twitter.com", "tiktok.com", "threads.net", "snapchat.com", "wa.me", "whatsapp.com",
  "t.me", "telegram.me", "telegram.org", "vk.com", "pinterest.com", "linktr.ee"]);
export function personalLink(u) {
  const h = bareHost(u && u.hostname), p = String((u && u.pathname) || "").toLowerCase();
  if (onHost(h, ["linkedin.com"])) return !/^\/(company|showcase)\/[^/]+/.test(p);
  return onHost(h, SOCIAL);
}
/* an e-mail address or a phone number in a link → "path" (drop the result) | "query" (cut the query string) | "" (clean) */
const URL_EMAIL = /[^\s@/?&=#]{1,64}@[^\s@/?&=#]{1,253}\.[a-z]{2,24}/i;
const PII_KEY = /^(e-?mail|mail|email_?address|phone|phone_?number|mobile|mob|tel|telephone|whatsapp|wa|msisdn|contact_?number|cell|cellphone)$/i;
const PHONE_SEG = /^(?:\+|00|0)\d{8,14}$/;
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return String(s || ""); } };
const digitsOnly = s => String(s || "").replace(/[\s().\-]/g, "");
export function urlPII(u) {
  const path = dec(u.pathname || "");
  if (URL_EMAIL.test(path) || path.split(/[/;]/).some(seg => PHONE_SEG.test(digitsOnly(seg)))) return "path";
  if (URL_EMAIL.test(dec(u.search || "")) || URL_EMAIL.test(dec(u.hash || ""))) return "query";
  for (const [k, v] of u.searchParams || []) {
    const d = digitsOnly(v);
    if ((PII_KEY.test(k) && (/\d{7,}/.test(d.replace(/^\+/, "")) || /@/.test(v))) || PHONE_SEG.test(d)) return "query";
  }
  return "";
}
/* the link as one canonical string: https, no www., no trailing slash, sorted query, no hash */
export function canonUrl(href) {
  let u; try { u = new URL(String(href || "")); } catch (e) { return ""; }
  const ps = [...u.searchParams.entries()].sort((a, b) => (a[0] + "=" + a[1]).localeCompare(b[0] + "=" + b[1]));
  const q = ps.length ? "?" + ps.map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&") : "";
  const path = (u.pathname || "/").replace(/\/+$/, "") || "";
  return "https://" + bareHost(u.hostname) + (u.port && u.port !== "443" && u.port !== "80" ? ":" + u.port : "") + path + q;
}
export const portalOf = host => (onHost(host, PORTALS) ? "portal" : onHost(host, ENTITIES) ? "entity" : onHost(host, AGGREGATORS) ? "aggregator" : "");

/* ---------------- word rules (wnorm() text; " w " boundaries; an Arabic word may take و/ف/ب/ل/ك + the article) ---------------- */
const AR_PRE = "(?:و|ف|ب|ل|ك)?(?:ال|لل)?";
function wordRx(list) {
  const alts = list.map(p => {
    const w = wnorm(p.replace(/\*$/, "")), star = /\*$/.test(p);
    if (/^[a-z0-9 ]+$/.test(w)) return w + (star ? "[a-z]*" : "");
    return w.split(" ").map((x, i, a) => AR_PRE + x + (star && i === a.length - 1 ? "\\S*" : "")).join(" ");
  });
  return new RegExp("(?:^| )(?:" + alts.join("|") + ")(?= |$)", "u");
}
const JOB = wordRx(["وظائف", "وظيفه", "وظيفه شاغره", "فرص عمل", "فرصه عمل", "توظيف", "راتب", "رواتب", "مطلوب مهندس*", "مطلوب فني*", "مطلوب عمال", "مطلوب موظف*", "مطلوب سائق*",
  "مطلوب محاسب*", "مطلوب مندوب*", "job", "jobs", "vacancy", "vacancies", "hiring", "careers", "career", "salary", "recruitment", "job opening*", "internship*"]);
const AWARD = wordRx(["رست مناقصه", "رسو مناقصه", "رسو عطاء", "تمت ترسيه", "تم ترسيه", "فاز بعقد", "فازت بعقد", "فوز بعقد", "تفوز بعقد", "يفوز بعقد",
  "award notice", "contract award notice", "awards contract", "wins contract", "won the contract", "won a contract", "wins a contract", "has been awarded", "was awarded", "were awarded",
  "secures contract", "secured a contract", "bags contract", "notice of award", "intention to award", "contract signed", "signs contract", "signed a contract"]);
const AWARD_WEAK = wordRx(["ترسيه", "ترسيات", "awarded", "contract award*", "award of contract"]);
const OPEN_NOTICE = wordRx(["سيتم ترسيه", "ستتم ترسيه", "يتم ترسيه", "تتم ترسيه", "اخر موعد لتقديم", "اخر موعد للتقديم", "اخر موعد لاستلام", "موعد فتح المظاريف", "كراسه الشروط",
  "تامين ابتدائي", "will be awarded", "shall be awarded", "to be awarded", "closing date", "closing time", "submission deadline", "deadline for submission", "bid due date", "bids due",
  "bid security", "bid bond", "bidding document*", "invitation to bid", "invitation for bid*", "sealed bids"]);
export const isAward = text => AWARD.test(text) || (AWARD_WEAK.test(text) && !OPEN_NOTICE.test(text));
const RFQ_BUY = wordRx(["استدراج عروض", "استدراج العروض", "دعوه لتقديم عروض", "دعوه لتقديم العروض", "مطلوب توريد", "مطلوب موردين", "مطلوب مورد", "نبحث عن موردين", "نبحث عن مورد",
  "نرغب في شراء", "مطلوب شراء", "buying request*", "buying lead*", "buy offer*", "buy lead*", "buy request*", "wanted to buy", "want to buy", "looking for supplier*",
  "looking for a supplier", "seeking supplier*", "sourcing request*", "purchase request*", "purchase requisition*", "we are looking for", "request for price quotation*"]);
const RFQ_WEAK = wordRx(["طلب عروض اسعار", "طلب عرض اسعار", "طلب عرض سعر", "عروض اسعار", "rfq", "rfqs", "request for quotation*", "request for quote*", "quotation request*"]);
const TENDER = wordRx(["مناقصه", "مناقصات", "ممارسه عامه", "ممارسه محدوده", "منافسه عامه", "منافسه محدوده", "منافسه رقم", "منافسه توريد", "طرح منافسه", "منافسات", "كراسه الشروط",
  "تامين ابتدائي", "فض المظاريف", "فتح المظاريف", "عطاءات", "تقديم العطاء", "tender*", "invitation to bid", "invitation for bid*", "itb", "ifb", "call for tender*", "call for bid*",
  "bid notice", "bidding document*", "procurement notice*", "expression of interest", "expressions of interest", "eoi", "request for proposal*", "rfp", "prequalification",
  "pre qualification", "appel d offres", "appels d offres", "licitacion", "ausschreibung*", "ihale"]);
const BUYER_MARK = wordRx(["رقم المناقصه", "رقم الممارسه", "رقم المنافسه", "رقم الطلب", "اخر موعد لتقديم", "اخر موعد للتقديم", "اخر موعد لاستلام", "تاريخ الاغلاق", "موعد الاغلاق",
  "كراسه الشروط", "تامين ابتدائي", "فض المظاريف", "مطلوب توريد", "نبحث عن موردين", "نبحث عن مورد", "نرغب في شراء", "rfq no", "rfq number", "tender no", "tender number", "bid no",
  "bid number", "reference no", "ref no", "closing date", "closing time", "submission deadline", "deadline for submission", "bid due date", "bids due", "due date", "bidding document*",
  "bid security", "bid bond", "we are looking for", "wanted to buy", "want to buy", "looking for supplier*", "looking for a supplier", "buying request*", "buy lead*", "buying lead*",
  "purchase request*"]);
const SELL = wordRx(["اطلب عرض سعر", "اطلب عرض اسعار", "احصل على عرض سعر", "للاستفسار", "اطلب الان", "للبيع", "قائمه الاسعار", "قائمه اسعار", "كتالوج", "منتجاتنا", "خدماتنا",
  "نقدم لكم", "وكيل معتمد", "موزع معتمد", "الوكيل الحصري", "سعر", "اسعار", "بسعر", "باسعار", "request a quote", "get a quote", "get quote", "get a free quote", "send inquiry",
  "send enquiry", "send an inquiry", "get latest price", "contact supplier", "for sale", "price list", "price", "prices", "catalog*", "buy now", "add to cart", "shop now",
  "our products", "our services", "we manufacture", "we supply", "we offer", "we produce", "leading manufacturer*", "leading supplier*", "min order", "minimum order", "moq",
  "fob price", "ex works"]);
const MAKER = new Set(["مصنع", "مصانع", "تصنيع", "انتاج", "منتج", "منتجي", "مصنعي", "مورد", "موردين", "موردي", "ورشه", "ورش",
  "manufacturer", "manufacturers", "manufacturing", "maker", "makers", "producer", "producers", "production", "exporter", "exporters", "supplier", "suppliers", "factory", "factories",
  "works", "workshop"].map(wnorm));
const PROJECT = wordRx(["توسعات", "توسعه", "حجر الاساس", "خط انتاج جديد", "خطوط انتاج جديده", "انشاء مصنع", "افتتاح مصنع", "مصنع جديد", "مصانع جديده", "مجمع صناعي جديد",
  "مشروع جديد", "مشاريع جديده", "تنفيذ مشروع", "بتكلفه", "باستثمارات", "استثمارات بقيمه", "new plant", "new factory", "new mill", "new facility", "new line", "new production line",
  "expansion", "expansions", "greenfield", "groundbreaking", "breaks ground", "broke ground", "to build", "construction of", "will build", "plans to build", "investment of",
  "inaugurat*", "commissioning"]);
const NEWS_W = wordRx(["خبر", "اخبار", "عاجل", "breaking news"]);
const LISTY = wordRx(["قائمه", "دليل", "اسماء", "عناوين", "list of", "lists of", "directory", "companies in", "manufacturers in", "suppliers in", "mills in", "plants in",
  "importers in", "distributors in", "dealers in", "wholesalers in", "buyers in", "factories in", "companies list", "producers in"]);
const TOP_N = /(?:^| )(?:top|best|largest|biggest|افضل|اكبر|اهم) \d+(?= |$)/u;
const COMPANY_W = wordRx(["شركه", "مصنع", "مصانع", "مجموعه", "للصناعات", "للصناعه", "ذ م م", "company", "co", "ltd", "limited", "inc", "group", "mill", "mills", "plant", "factory",
  "industries", "industrial", "llc", "fze", "fzco", "fzc", "corp", "corporation", "holding", "gmbh", "plc", "manufacturing"]);
export const SERVICE_RX = wordRx(["صيانه", "تكسيه", "كسوه", "تجليخ", "طلاء", "اصلاح", "تصليح", "خدمه", "خدمات", "تركيب", "تاهيل", "اعاده تاهيل", "عمره", "تلبيس", "معالجه",
  "maintenance", "repair*", "coating", "covering", "recovering", "grinding", "plating", "refurbish*", "overhaul*", "rehabilitation", "installation", "servicing", "service", "services"]);

/* ---------------- the product: requirements, names ---------------- */
/* words that never make a product requirement on their own */
const GENERIC = new Set(["مصنع", "مصانع", "شركه", "شركات", "منتج", "منتجات", "مواد", "اجهزه", "معدات", "توريد", "تجاره", "صناعه", "صناعي", "صناعيه", "انواع", "كل", "جميع", "في", "من",
  "علي", "على", "عن", "مع", "او", "و", "the", "of", "for", "and", "or", "in", "on", "to", "a", "an", "with", "products", "product", "industrial", "industry", "material", "materials",
  "equipment", "supply", "supplies", "goods", "items", "all", "types", "company", "companies", "factory", "factories",
  "صيانه", "تكسيه", "كسوه", "تجليخ", "طلاء", "اصلاح", "تصليح", "خدمه", "خدمات", "تركيب", "تاهيل", "عمره", "تلبيس", "معالجه", "maintenance", "repair", "repairs", "coating",
  "covering", "recovering", "grinding", "plating", "refurbishment", "overhaul", "rehabilitation", "installation", "servicing", "service", "services"].map(wnorm));
const clip = (s, n) => { const a = Array.from(String(s || "").replace(/\s+/g, " ").trim()); return a.length > n ? a.slice(0, n).join("").replace(/\s+\S*$/, "").trim() : a.join(""); };
/* one text → its list items → [{label, words: [stem…], latin}] (generic and service words left out) */
function itemsOf(s) {
  return String(s || "").split(/[,،;؛/|]+| و (?=\S)| and /).map(x => x.trim()).filter(Boolean).map(label => {
    const ws = wnorm(label).split(" ").filter(w => w && w.length >= 2 && !GENERIC.has(w) && !GENERIC.has(stemW(w)) && !/^\d+$/.test(w)).map(stemW);
    return { label, words: [...new Set(ws)], latin: !AR_WORD.test(label) };
  }).filter(x => x.words.length).slice(0, 3);
}
/* product (+ product_en) → {parts, ar, en, obj, objEn, service, empty}: parts = the alternatives a page may satisfy; ar / en = the
   product's names for the Arabic / English templates; obj / objEn = the thing a service is done on */
export function productNeed(product, productEn = "", { service = false } = {}) {
  const p = String(product || "").trim(), e = String(productEn || "").trim();
  const parts = [...itemsOf(p), ...itemsOf(e)];
  const svc = !!service || SERVICE_RX.test(" " + wnorm(p) + " ") || SERVICE_RX.test(" " + wnorm(e) + " ");
  const ar = AR_WORD.test(p) ? clip(p, 60) : AR_WORD.test(e) ? clip(e, 60) : "";
  const en = e && !AR_WORD.test(e) ? clip(e, 80) : p && !AR_WORD.test(p) ? clip(p, 80) : "";
  const firstAr = parts.find(x => !x.latin), firstEn = parts.find(x => x.latin);
  const objOf = x => { if (!x) return ""; const ws = String(x.label).split(/\s+/).filter(w => !GENERIC.has(wnorm(w)) && wnorm(w)); return clip(ws.join(" "), 40); };
  return { parts, ar, en, obj: objOf(firstAr) || clip(p, 40), objEn: objOf(firstEn), service: svc, empty: !parts.length };
}
/* industries («ورق، كرتون، بلاستيك») → ≤ 3 entries: {label, words, ar, en} */
export function industryNeed(list) {
  const raw = Array.isArray(list) ? list.join("، ") : String(list || "");
  return itemsOf(raw).map(x => ({ label: clip(x.label, 40), words: x.words, latin: x.latin, ar: x.latin ? "" : clip(x.label, 40), en: x.latin ? clip(x.label, 40) : "" }));
}

/* ---------------- matching a page ---------------- */
const at = (stem, toks) => { const out = []; toks.forEach((t, i) => { if (t.f.has(stem)) out.push(i); }); return out; };
/* does this text name one of the product's alternatives? → the positions of the head word, or null */
export function matchNeed(need, toks) {
  if (!need || !need.parts) return null;
  for (const it of need.parts) {
    const n = it.words.length, head = it.latin ? n - 1 : 0, hp = at(it.words[head], toks);
    if (!hp.length) continue;
    if (n === 1) return hp;
    if (it.words.some((w, i) => i !== head && at(w, toks).length)) return hp;
  }
  return null;
}
export const matchIndustries = (inds, toks) => (inds || []).some(x => { const head = x.latin ? x.words.length - 1 : 0; return at(x.words[head], toks).length > 0; });
const bareW = w => wnorm(w).replace(/^(?:و|ف|ب|ل|ك)?(?:ال|لل)?(?=\S{3,})/, "");
const isMaker = t => !!t && (MAKER.has(t.w) || MAKER.has(bareW(t.w)));
/* the product right next to a maker word: in Arabic BEFORE it («مصنع ألمنيوم»; «تصنيع وتوريد الألمنيوم»), in English AFTER it
   ("aluminium manufacturers") or before it with "of" ("manufacturer of aluminium") */
function makerNext(pos, toks) {
  for (const i of pos) {
    const latin = /^[a-z]/.test(toks[i].w);
    if (!latin && (isMaker(toks[i - 1]) || (toks[i - 1] && /^و/.test(toks[i - 1].w) && isMaker(toks[i - 2])))) return true;
    if (latin && (isMaker(toks[i + 1]) || isMaker(toks[i + 2]) || (toks[i - 1] && toks[i - 1].w === "of" && isMaker(toks[i - 2])) || (toks[i - 2] && toks[i - 2].w === "of" && isMaker(toks[i - 3])))) return true;
  }
  return false;
}
/* ---------------- one page → its type ----------------
   r = {title, snippet, url}; o = {intent: tenders|rfq|buyers|projects|"" (a plain search), need, inds, importers}
   → {type: tender|rfq|buyer|buyer_list|project|news|other, official, aggregator, competitor} */
const pathWords = u => dec(u.pathname || "").replace(/[-_/+.=&?%]+/g, " ");
export function classify(r, o = {}) {
  let u; try { u = new URL(String((r && r.url) || "")); } catch (e) { return { type: "other", official: false, aggregator: false, competitor: false }; }
  const host = bareHost(u.hostname), path = u.pathname.toLowerCase();
  const text = " " + wnorm([r.title, r.snippet, pathWords(u)].join(" ")) + " ";
  const kind = portalOf(host), out = (type, x) => ({ type, official: false, aggregator: false, competitor: false, ...(x || {}) });
  const toks = o.need || o.inds ? textOf([r.title, r.snippet, pathWords(u)].join(" ")) : null;
  const prod = toks && o.need ? matchNeed(o.need, toks) : null;
  const b2b = onHost(host, MARKETS_B2B), buyPath = b2b && BUY_PATH.test(path);
  const tenderW = TENDER.test(text), rfqBuy = RFQ_BUY.test(text), rfqWeak = RFQ_WEAK.test(text), buyMark = BUYER_MARK.test(text) || buyPath;
  if (onHost(host, REFERENCE)) return out("other");
  if (JOB.test(text) && !tenderW && !rfqBuy) return out("other");
  if (isAward(text)) return out("news", { official: kind === "portal" || kind === "entity" });
  if (kind === "portal") return out(rfqBuy || rfqWeak ? "rfq" : "tender", { official: true });
  if (kind === "entity" && (tenderW || rfqBuy || (rfqWeak && buyMark))) return out(tenderW && !rfqBuy ? "tender" : "rfq", { official: true });
  if (b2b) return out(buyPath || /^sourcing\./.test(host) ? "rfq" : "other", { competitor: !buyPath });
  if (prod && !buyMark && (makerNext(prod, toks) || SELL.test(text) || rfqWeak)) return out("other", { competitor: true });
  if (kind === "aggregator") return out("tender", { aggregator: true });
  if (rfqBuy || (rfqWeak && buyMark)) return out("rfq");
  if (tenderW) return out("tender");
  if (PROJECT.test(text)) return out("project");
  if (onHost(host, NEWS) || NEWS_PATH.test(path) || NEWS_W.test(text)) return out("news");
  if (o.intent === "buyers" && toks) {
    const ind = o.inds && o.inds.length ? matchIndustries(o.inds, toks) : false;
    if (ind || (o.importers && prod)) {
      const dirHost = onHost(host, DIRECTORIES), title = " " + wnorm(r.title) + " ";
      const dirOne = dirHost && /\/(c|company|companies|profile|firm|en\/profile)\/[^/]+/.test(path) && !/[?&](q|search|keyword)=/.test(u.search);
      const list = (dirHost && !dirOne) || LISTY.test(title) || TOP_N.test(title) || /\/(search|category|categories|list|lists|directory|companies)(\/|$)/.test(path)
        || /(^| )(مصانع|شركات|مستوردين|مستوردي|موزعين|موزعي) \S+ (في|ب)/.test(title);
      if (list) return out("buyer_list");
      if (dirOne || COMPANY_W.test(title) || /^\/?(|en|ar|home|index\.html?|about[^/]*|about-us|who-we-are)\/?$/.test(path)) return out("buyer");
    }
  }
  return out("other");
}
/* the product named in a text (for the score: +2 title, +1 snippet) */
export function namedIn(s, need, inds) {
  const toks = textOf(s);
  return !!((need && matchNeed(need, toks)) || (inds && inds.length && matchIndustries(inds, toks)));
}
/* is a classified page about the seller's product? tender / rfq / news: the product; buyer / buyer_list / project: an industry (or the
   product, for an importers' query); other: never */
export function relevant(r, c, o = {}) {
  let u = null; try { u = new URL(String(r.url || "")); } catch (e) { u = null; }
  const toks = textOf([r.title, r.snippet, u ? pathWords(u) : ""].join(" "));
  if (c.type === "tender" || c.type === "rfq" || c.type === "news") return !!(o.need && matchNeed(o.need, toks));
  if (c.type === "buyer" || c.type === "buyer_list" || c.type === "project") return !!((o.inds && o.inds.length && matchIndustries(o.inds, toks)) || (o.importers && o.need && matchNeed(o.need, toks)));
  return false;
}
export const TYPES = Object.freeze(["tender", "rfq", "buyer", "buyer_list", "project", "news", "other"]);
