/* The 11 governorates of the Sultanate of Oman (Muscat, Dhofar, Musandam, Al Buraimi, Ad Dakhiliyah, North and South Al Batinah,
   South and North Ash Sharqiyah, Ad Dhahirah, Al Wusta; seats and wilayats: fm.gov.om «Oman by region»), shared by every page for
   the geographic split. code, name, short profile, places in it (wilayats and industrial cities, used to map any city text to its
   governorate; checked on OpenStreetMap, 2026-11-28). */
(function () {
  var L = [
    ["MCT", "مسقط", "العاصمة ومركز الأعمال والخدمات، وفيها مدينة الرسيل الصناعية وواحة المعرفة مسقط ومطار مسقط الدولي.", ["مسقط", "Muscat", "مطرح", "Muttrah", "Mutrah", "بوشر", "Bawshar", "Bausher", "السيب", "Seeb", "العامرات", "Amerat", "قريات", "Quriyat", "الرسيل", "Rusayl", "Rusail", "الوادي الكبير", "Wadi Al Kabir", "Wadi Kabir", "روي", "Ruwi", "غلا", "Ghala", "الخوير", "Khuwair", "الحيل", "Al Hail", "الموالح", "Mawaleh", "المعبيلة", "Mabela", "Maabela", "القرم", "Qurum", "الغبرة", "Ghubrah", "واحة المعرفة", "Knowledge Oasis"]],
    ["DHO", "ظفار", "أقصى جنوب السلطنة ومركزها صلالة، وفيها ميناء صلالة والمنطقة الحرة بصلالة ومدينة ريسوت الصناعية والمنطقة الحرة بالمزيونة.", ["ظفار", "Dhofar", "صلالة", "Salalah", "طاقة", "Taqah", "مرباط", "Mirbat", "Murbat", "رخيوت", "Rakhyut", "ثمريت", "Thumrait", "ضلكوت", "Dhalkut", "المزيونة", "Mazunah", "Mazyunah", "Mazyona", "مقشن", "Muqshin", "شليم", "Shalim", "Shaleem", "سدح", "Sadah", "ريسوت", "Raysut", "Raysoot"]],
    ["MUS", "مسندم", "شبه جزيرة مطلة على مضيق هرمز تفصلها أراضي دولة الإمارات عن بقية السلطنة، ومركزها خصب.", ["مسندم", "Musandam", "خصب", "Khasab", "دبا", "Dibba", "Diba", "بخا", "Bukha", "مدحاء", "Madha", "محاس", "Mahas"]],
    ["BUR", "البريمي", "على الحدود مع دولة الإمارات، وفيها مدينة البريمي الصناعية.", ["البريمي", "Buraimi", "Buraymi", "محضة", "Mahdah", "Mahda", "السنينة", "Sunaynah"]],
    ["DAK", "الداخلية", "قلب عُمان الداخلي ومركزها نزوى، وفيها مدينتا نزوى وسمائل الصناعيتان.", ["الداخلية", "Dakhiliyah", "Dakhiliya", "Dakhliya", "نزوى", "Nizwa", "بهلاء", "Bahla", "الحمراء", "Al Hamra", "إزكي", "ازكي", "Izki", "سمائل", "Samail", "Sumail", "Semail", "بدبد", "Bidbid", "الجبل الأخضر", "Jabal Akhdar"]],
    ["BTN", "شمال الباطنة", "مركزها صحار، وفيها ميناء صحار والمنطقة الحرة بصحار ومدينتا صحار والسويق الصناعيتان.", ["شمال الباطنة", "North Batinah", "Batinah North", "صحار", "Sohar", "Suhar", "شناص", "Shinas", "لوى", "Liwa", "صحم", "Saham", "الخابورة", "Khaburah", "Khabourah", "السويق", "Suwaiq", "Suwayq"]],
    ["BTS", "جنوب الباطنة", "مركزها الرستاق، وفيها مدينة خزائن الاقتصادية في ولاية بركاء.", ["جنوب الباطنة", "South Batinah", "Batinah South", "الرستاق", "Rustaq", "Rustaq", "العوابي", "Awabi", "نخل", "Nakhal", "وادي المعاول", "Wadi Al Maawil", "بركاء", "Barka", "Barkaa", "المصنعة", "Musannah", "Al Musanaa", "خزائن", "Khazaen"]],
    ["SHS", "جنوب الشرقية", "مركزها صور، وفيها مدينة صور الصناعية ومصانع الغاز الطبيعي المسال والأسمدة.", ["جنوب الشرقية", "South Sharqiyah", "Sharqiyah South", "صور", "Sur Industrial", "Sur,", "الكامل والوافي", "Al Kamil", "جعلان بني بو حسن", "جعلان بني بو علي", "Jaalan", "Jalan Bani", "مصيرة", "Masirah"]],
    ["SHN", "شمال الشرقية", "مركزها إبراء، وفيها مدينة المضيبي الصناعية.", ["شمال الشرقية", "North Sharqiyah", "Sharqiyah North", "إبراء", "ابراء", "Ibra", "المضيبي", "Mudhaibi", "Mudaybi", "بدية", "Bidiyah", "Bidiya", "القابل", "Al Qabil", "وادي بني خالد", "Wadi Bani Khalid", "دماء والطائيين", "Dima"]],
    ["DHA", "الظاهرة", "مركزها عبري، وفيها مدينة عبري الصناعية قرب حقول النفط والغاز.", ["الظاهرة", "Dhahirah", "Dhahira", "Dhahirah", "عبري", "Ibri", "ينقل", "Yanqul", "ضنك", "Dhank"]],
    ["WUS", "الوسطى", "مركزها هيماء، وفيها المنطقة الاقتصادية الخاصة بالدقم وميناء الدقم.", ["الوسطى", "Wusta", "هيماء", "Haima", "Haimaa", "محوت", "Mahout", "الدقم", "Duqm", "الجازر", "Al Jazir"]]
  ];
  var BY = {}; L.forEach(function (r) { BY[r[0]] = r; });
  function of(t) {
    t = String(t || "");
    if (BY[t]) return t;
    for (var i = 0; i < L.length; i++) { if (t.indexOf(L[i][1]) > -1) return L[i][0]; }
    for (i = 0; i < L.length; i++) { for (var j = 0; j < L[i][3].length; j++) if (t.indexOf(L[i][3][j]) > -1) return L[i][0]; }
    return "";
  }
  /* the governorate of a seller from its address (or its name, e.g. «… – صحار»); unknown stays unknown ("") — never guessed */
  function seller(name, city) {
    return of(city) || of(name) || "";
  }
  function opts(sel, all) { return '<option value="">' + (all || "كل المحافظات") + '</option>' + L.map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === sel ? " selected" : "") + '>' + r[1] + '</option>'; }).join(""); }
  var IMG = {"MCT": ["img/rg-MCT.jpg", "https://commons.wikimedia.org/wiki/File:Muttrah_Corniche_2.jpg"], "DHO": ["img/rg-DHO.jpg", "https://commons.wikimedia.org/wiki/File:OM-Salalah-hafen.jpg"], "MUS": ["img/rg-MUS.jpg", ""], "BUR": ["img/rg-BUR.jpg", "https://commons.wikimedia.org/wiki/File:SULTAN_QABOOS_MASJID_AL_BURAIMI.jpg"], "DAK": ["img/rg-DAK.jpg", "https://commons.wikimedia.org/wiki/File:Nizwa_Fort_and_Minaret_of_Friday_Mosque.JPG"], "BTN": ["img/rg-BTN.jpg", "https://commons.wikimedia.org/wiki/File:Sohar_Fort_%2850931966771%29.jpg"], "BTS": ["img/rg-BTS.jpg", "https://commons.wikimedia.org/wiki/File:Al_Rustaq_Fort_05.jpg"], "SHS": ["img/rg-SHS.jpg", "https://commons.wikimedia.org/wiki/File:Oman%2C_Sur%2C_Dhow_shipyard.jpg"], "SHN": ["img/rg-SHN.jpg", "https://commons.wikimedia.org/wiki/File:Wadi_Bani_Khalid_East_RB.jpg"], "DHA": ["img/rg-DHA.jpg", "https://commons.wikimedia.org/wiki/File:Ibri%2C_Oman_%282013%29.jpg"], "WUS": ["img/rg-WUS.jpg", "https://commons.wikimedia.org/wiki/File:Duqm_Fishing_Port.jpg"]};
  /* International records (owner 2026-12-13 «بدل محلية اكتب دولية»): a record is international only when its own fields say so —
     no Omani governorate (region_code) and a country (country_ar / country_en) that is not Oman, or, without a country, a market
     of its own other than the local one (market: gulf, arab, africa, asia, europe; the local market is "local" / "om"). Never guessed
     from a title. intl(r) gives {ar, en} (the country's names, "" when the record has none) or null; intlLabel(r, lang) the label shown
     where a local record shows its governorate: «دولية · تركيا» / "International · Turkiye" ("" for a local record; lang defaults to
     the page's language). */
  var OM = /^(سلطنة\s*)?عُ?مان$|^(the\s+)?(sultanate\s+of\s+)?oman$|^om$|^omn$/i;
  function intl(r) {
    if (!r || typeof r !== "object" || BY[r.region_code]) return null;
    var ca = String(r.country_ar || "").trim(), ce = String(r.country_en || "").trim(), mk = String(r.market || "").trim().toLowerCase();
    if (ca || ce) return OM.test(ca) || OM.test(ce) ? null : { ar: ca, en: ce };
    return mk && mk !== "local" && mk !== "om" ? { ar: "", en: "" } : null;
  }
  function intlLabel(r, lang) {
    var x = intl(r); if (!x) return "";
    if ((lang || window.MIGLANG) === "en") return "International" + (x.en || x.ar ? " · " + (x.en || x.ar) : "");
    return "دولية" + (x.ar || x.en ? " · " + (x.ar || x.en) : "");
  }
  window.MIGREG = {
    list: L, by: BY, of: of, seller: seller, opts: opts, intl: intl, intlLabel: intlLabel, country: "عُمان",  /* a nation-wide item (no region) */
    img: function (c) { return (IMG[c] || ["img/hero.jpg", ""])[0]; }, credit: function (c) { return (IMG[c] || ["", ""])[1]; },
    name: function (c) { return BY[c] ? BY[c][1] : "غير محددة"; },
    url: function (c) { return "region.html#" + c; },
    /* remember the visitor's chosen region across pages */
    /* one-time hand-off: the next page opens already filtered on this region */
    set: function (c) { try { if (c) sessionStorage.setItem("mig-reg1", c); else sessionStorage.removeItem("mig-reg1"); } catch (e) {} },
    take: function (hash) { var h = (hash || location.hash || "").replace("#", ""), c = ""; if (h.indexOf("reg-") === 0 && BY[h.slice(4).toUpperCase()]) c = h.slice(4).toUpperCase(); try { c = c || sessionStorage.getItem("mig-reg1") || ""; sessionStorage.removeItem("mig-reg1"); } catch (e) {} return BY[c] ? c : ""; },
    get: function () { return ""; }
  };
})();
