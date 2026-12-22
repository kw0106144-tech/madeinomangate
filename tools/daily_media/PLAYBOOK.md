# «التحديث اليومي» — the daily content update of madeinomangate.com

**Page addresses (khaled, 2026-12-22: «مش عايز ولا منصة ولا صفحة فيها index.html»):** never write `.html`, `.htm` or `index.html`
in an address of THIS site: not in data, pages, scripts, messages or reports (write `/tenders`, `/event#ev12`, `/`).
`deploy/clean_urls.py` rewrites the build and `deploy/check.py` refuses a page that links one; never switch them off.
Only the source addresses of other companies' sites keep their own ending.

Every day a scheduled Claude session adds the NEW real items of the last days to the site, then pushes to `main`
(`deploy-site` publishes it). Seven kinds of content (procurement every day for the local, Gulf and international markets: section «Procurement»), plus the daily market closes (section «Market prices» below):

| Kind | File the merge script writes | Shown on |
|---|---|---|
| Industry news | `data/real.js` → `REAL.news` | `/news/`, home page, Reem / Salem search |
| Procurement news (contract awards) | `data/real.js` → `REAL.awards` (and news items with category «مشتريات») | `/winners/`, `/news/` |
| Project news (new projects with their latest news) | `data/projects.js` → `MIG.PROJECTS_REAL` | `/projects/`, `/project-news/` |
| Exhibitions & events in Oman | `data/real.js` → `REAL.events` | `/events/`, `/event#evN` |
| Videos | `data/videos.js` → `MIGVIDS` (+ `img/yt/<id>.jpg`) | `/videos/` |
| Tenders & RFQs open now (this country) | `data/real.js` → `REAL.tenders` | `/tenders/`, `/rfqs/`, home «المرصد الصناعي» (tenders by governorate, open opportunities by sector), Reem / Salem search |
| International tenders (GCC, Arab, Africa, Asia, Europe) | `data/real.js` → `REAL.tenders_intl` | `/tenders/` (markets), home counters |

## The rules (owner's decisions — never break them)
1. **Only real, verified items.** Open every article / page yourself (curl or WebFetch) and take the date and every number from
   it. Never invent, never "sample", never guess a date. Can't verify → drop it.
2. Every item keeps its **source URL**. Never a phone number or a personal e-mail in any text.
   For a TENDER or a CONTRACT AWARD (not an RFQ) the merge script locks that source (owner 2026-12-17 «شيل المصادر من الملفات»): it goes
   into `data/sources-vault.jsonl`, readable only with the owner's private key, and `data/real.js` keeps only `source_key` (a hash used to
   drop duplicates). Give the sources in the input files as always; never copy a tender's or award's source into any other file, text or
   commit message. RFQs keep their source in `data/real.js` as before. `deploy/check.py` refuses a tender / award source left readable.
3. **No duplicates**: the merge script drops a URL or title already in the data; also do not add a second article about a story
   already covered (read the latest items first).
4. Arabic is Modern Standard Arabic; every Arabic text gets a faithful English twin (`*_en` fields). The script writes the English
   into `data/i18n-en.js` (numbers become `{n}`).
5. Nothing political or unrelated to industry, trade, energy, construction, procurement and the industrial economy of Oman.
6. Never touch anything else (legal text, plan prices, plans, Reem / Salem, the site code).

## Steps
1. `cd` to the repository root (`kw0106144-tech/madeinomangate`), `git pull --ff-only origin main`.
2. Read what is there: the newest 30 `REAL.news`, the newest 15 `REAL.awards`, all `MIG.PROJECTS_REAL` names, all `REAL.events`
   (name_en + start_date), all `MIGVIDS` ids. Note today's Oman date.
3. Research (WebSearch + open each page). Targets per day — fewer is fine, **zero is fine** when nothing new is real:
   - **news** (up to 15): Oman manufacturing, industrial investment, the Ministry of Commerce, Industry and Investment Promotion,
     Madayn's industrial cities, OPAZ (Duqm and the free zones), exports and non-oil trade, the energy industry, construction materials,
     food manufacturing; published in the last 3 days. Sources: Madayn's news (madayn.om/ar/feed/, it opened from the build machine on
     2026-11-28), the Oman News Agency (omannews.gov.om), the ministries' and companies' own news pages, Oman Observer, Times of Oman,
     Muscat Daily, zawya.com. Procurement / tender news can use category «مشتريات».
   - **procurement, every day** (tenders, RFQs and procurement requests, contract awards, procurement and project news — local,
     Gulf and international): section «Procurement» below, with its sources, targets and fields.
   - **projects** (up to 6): newly announced or newly awarded Oman projects (construction, infrastructure, industrial, energy,
     health, education, hospitality), last 7 days, each with one news line.
   - **events** (up to 5): Oman industrial exhibitions / conferences whose next edition's dates are now published on the official
     site or venue calendar (the Muscat Exhibition and Convention Center decc.qa, Oman National Convention Centre qncc.qa, Oman Chamber). Start date after today.
   - **videos** (up to 8): YouTube videos from official / reputable channels about Oman industry, last 14 days. Verify each with
     `curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json"` (must be 200), title and
     channel from oEmbed, upload date from the watch page.
4. Write the verified items as JSON arrays in a NEW scratch directory (outside the repo), file names and fields exactly:
   - `new-news.json`: `title_ar, summary_ar, title_en, summary_en, source_name (Arabic outlet name as in the data, e.g.
     «المؤسسة العامة للمناطق الصناعية (مدائن)», «عُمان أوبزرفر», «تايمز أوف عُمان», «وكالة الأنباء العمانية», «زاوية»), source_name_en (the outlet's own English name, e.g. «Oman Observer», «Times of Oman»: the English pages
     show it; give it for every item), date (YYYY-MM-DD), category_ar
     (استثمار|صناعة|صادرات|طاقة|معارض|شؤون حكومية|تقنية|اقتصاد|مشتريات|مشروعات), region_code (MCT DHO MUS BUR DAK BTN BTS SHS SHN DHA WUS or ""), url,
     image_source_url`
   - `new-awards.json`, `new-tenders.json`, `new-tenders-intl.json`: section «Procurement» below.
   - `new-projects.json`: `name_ar, name_en, region_code, city, city_en, sector_ar (سكني|تجاري|بنية تحتية|صناعي|صحي|تعليمي|ضيافة
     وسياحة|طاقة ومرافق — use the values of MIG.SECTORS in data/projects.js), stage (0 التخطيط … 6, as MIG.STAGES), value_aed_million (millions of OMR; the key keeps the template's name)
     (number or null), owner_ar/en, contractor_ar/en, consultant_ar/en ("" when not published), start, end, update_date,
     update_ar, update_en, source_url`
   - `new-events.json`: `id (kebab-slug-year), name_ar, name_en, start_date, end_date, city, city_en, region_code, venue, venue_en,
     organizer, sector_ar, sector_en, url, about_ar, about_en, agenda_ar[], agenda_en[], source_url, image_source_url`
   - `new-videos.json`: `id, title_original, title_ar, title_en, channel, date, duration (MM:SS), category_ar (تقارير اقتصادية|مؤتمرات
     وفعاليات|مصانع وجولات|تقنية وصناعة متقدمة|استثمار وتصدير|لقاءات صناعية), governorate` — these six categories are always accepted (also while
     `data/videos.js` is empty); the script saves each new video's picture as `img/yt/<id>.jpg` (it creates the folder) and drops a
     video whose picture does not download
5. `python3 -I tools/daily_media/merge.py . <scratch dir>` — it prints what it added and what it dropped (and why).
6. Checks (all must pass): `node --check data/real.js data/projects.js data/videos.js data/i18n-en.js`;
   `node --test functions/_tests/*.test.mjs`; `bash deploy/build.sh <new empty dir>` ends with `check: OK`.
7. Nothing added → stop, commit nothing. Otherwise `git add data img/yt && git commit` with a message like
   «Daily update: N news, N awards, N projects, N events, N videos, N tenders, N RFQs» (section «Procurement») and
   `git push origin main`.
8. Wait for the `deploy-site` run of that commit to succeed (`gh api "repos/kw0106144-tech/madeinomangate/actions/runs?head_sha=<sha>"`).
   Then open https://www.madeinomangate.com/news/ and the same with `?lang=en` (Playwright): the newest item is there and the English
   page shows no Arabic line except the «العربية» button. If an English line shows Arabic, add its pair to `data/i18n-en.js`
   (load / dump the JSON after `window.I18N_EN=`) and push again.
9. Final report: what was added (counts + titles) and what was dropped.

## Procurement (every day — owner decision 2026-11-28)
Every daily update covers, every day: **government tenders, semi-government tenders, requests for quotations (RFQs) and
procurement requests (public and private), contract awards (public and private), procurement news and project news**, each for
three markets: **local** (Oman, the 11 governorates), **Gulf** (Saudi Arabia, the UAE, Kuwait, Qatar, Bahrain) and **international** (Africa, Asia, Europe — an Arab country goes to its
continent: Egypt / Morocco → `africa`, Jordan / Iraq → `asia`). Market prices, industry news, videos and events stay as above.

| Category | Local | Gulf | International | Input file → data |
|---|---|---|---|---|
| Government tenders (`kind` gov, `category` tender) | up to 20 | up to 6 | up to 6 | local: `new-tenders.json` → `REAL.tenders`; Gulf / intl: `new-tenders-intl.json` → `REAL.tenders_intl` |
| Semi-government tenders (`kind` semi-gov: state-owned / government-linked companies) | up to 10 | up to 4 | up to 4 | same files |
| RFQs and procurement requests (`category` rfq; `kind` gov / semi-gov / private) | up to 15 | up to 5 | up to 5 | same files |
| Contract awards, public and private (`kind`) | up to 8 | up to 4 | up to 4 | `new-awards.json` (`market`) → `REAL.awards` |
| Procurement news and requests (public and private) | up to 5 | up to 3 | up to 3 | `new-news.json`, `category_ar` «مشتريات» (+ `market`, `country_*` abroad) → `REAL.news` |
| Project news | up to 6 (`new-projects.json` → `MIG.PROJECTS_REAL`) | up to 3 | up to 3 | Gulf / intl: `new-news.json`, `category_ar` «مشروعات», `market`, `country_*` |

The targets are ceilings: **up to N new verified items per day, never pad**. Zero is a correct answer for a category on a day when
nothing new and real was published. An item counts only when its own page was **opened that day** and every field below was read
on it (no item from a search snippet, a mirror alone, memory or an older list). A mirror or aggregator may only lead you to the
notice: open the official notice and take the reference number and the dates from it.

**Sources** (local, Gulf, international and awards): the list of procurement sources is kept privately, outside this public
repository (owner 2026-12-17, «شيلهم»: a tender's sources are internal). It is the file `private-sources/playbook-sources/om.md` of the
private repository `kw0106144-tech/madeinuaegate`: attach that repository read-only (add_repo) and read the file before the
procurement search. Never copy the list, or any part of it, into this repository or any public file, and never put a portal's or a
publisher's name in an item's `entity_*` or `ref` (tools/daily_media/merge.py takes such a label out). If the file cannot be read,
search the official government, semi-government and international procurement portals of each market and say so in the report.

**Fields** (the merge script refuses an item without its required fields, with a reason):
- `new-tenders.json` (local) and `new-tenders-intl.json` (Gulf, international), one object per notice: `ref` (the notice number),
  `category` (tender|rfq), `kind` (gov|semi-gov|private), `title_ar`, `title_en`, `title_original` (as published), `entity_ar`,
  `entity_en`, `region_code` (MCT DHO MUS BUR DAK BTN BTS SHS SHN DHA WUS, or null for a country-wide notice), `city`, `city_en`, `sector_ar`, `sector_en`, `publish_date`, `closing_date` (YYYY-MM-DD, from the notice), `publish_date` may be "" ONLY for a notice of an
  official dashboard whose public list shows no publish date (`UNDATED_HOSTS` in merge.py, the same in every platform: today the Oman
  Tender Board's eTendering public dashboard `etendering.tenderboard.gov.om`, whose «المناقصات المطروحة» list gives the closing date
  but no publish date), with `source_url` on that dashboard and its closing date read there and in the future: it is stored as null and
  the pages show no publish date. Never guess or copy a publish date,
  `procurement_type` (as published, e.g. «Open tender», «RFQ», «مناقصة عامة»; required for an RFQ), `estimated_value` + `currency`
  (ISO code, only when published — never a guess), `source_url` (https: the official notice or its portal page), `detail_url` (https,
  the notice itself, when it has its own address), `via` (where you found it). Gulf / intl also: `market` (gulf|africa|asia|europe),
  `country_ar`, `country_en`, `source_name` (e.g. «World Bank – Procurement Notices»).
- `new-awards.json`: `market` (local|gulf|africa|asia|europe), `kind` (gov|semi-gov|private: who awarded), `ref` (the tender /
  contract number when published, else ""), `title_ar`, `title_en`, `winner_ar`, `winner_en`, `awarding_entity_ar`,
  `awarding_entity_en`, `sector_ar`, `sector_en`, `region_code` (local: MCT DHO MUS BUR DAK BTN BTS SHS SHN DHA WUS) — `""` for a nation-wide award (no municipality / governorate named; the pages show the
  country) — or `country_ar` + `country_en` (Gulf / intl), `city`,
  `city_en`, `date` (the day the award was published), `value_million` + `currency` (when published), `source_url` (https).
- Procurement and project news abroad: `new-news.json` as above, plus `market` and `country_ar` / `country_en`.

**What the script refuses** (and prints with its reason): a missing required field; a source that is not https; a publish date in
the future, or a missing one (except the dashboards of `UNDATED_HOSTS` above); a tender / RFQ whose closing date is today or earlier (the pages count it as closed) or before its publish date; a
duplicate (same reference number + entity, same title + entity, same notice / source page — also against everything already in the
data); an e-mail address, a phone number, or a person's name / contact line («المهندس …», «للتواصل», «Mr …», «contact person») in any
text; a Gulf item from a non-GCC country or an international item from a GCC country; an unknown market, kind or category; a
`status` field. **The status is never stored as text**: the pages derive open / closing soon / closed from `closing_date` every day.

Commit message: «Daily update: N news, N awards (local / Gulf / intl), N projects, N events, N videos, N tenders, N RFQs (local /
Gulf / intl), N market closes»; the merge script prints these counts (`tenders`, `rfqs`, `awards`, `local`, `gulf`, `intl`).

**Counts on the pages**: never type a number. Every count a page shows (home «المرصد الصناعي», the directory, products, tenders,
RFQs, awards, projects, news) is computed from the data at build time (`site.py` `COUNTS` → `{{N_…}}`; `deploy/check.py` «counts»); the build refuses a number in front of one of those
words that is not computed (or an approved figure on the check's allow-list; none for Oman today) and the same words with two different numbers
on two pages.

## Market prices (every day): `REAL.market` → home ticker and `/bourse/`
Owner decision 2026-11-28: the prices on the site are REAL closes, refreshed every day; the browser never moves a price and never
shows a typed fallback (no `REAL.market` closes → the ticker is hidden; `/bourse/` lists the names without a price). Exchange:
**Muscat Stock Exchange (MSX, msx.om)** — the MSX 30 Index (MSX30) and the industrial stocks OQBI, OCOI, RCCI, OCAI, VOES, ATMI, OMIF, OFMI, AMCI, GICI, AACT (`REAL.market` in `data/real.js`; the English pages show each row's `name_en`).
The rows were added on 2026-11-28 with `new-market.json` (step 6), closes of 2026-11-24 (the last session before the national
holidays), read on the exchange's own pages and checked against TradingView (`MSX:<symbol>`, the row's `cross_check_url`). Left out
on 2026-11-28 because the two disagreed or the stock did not trade in that session: SFMI, NBII, OCHL, OPCI, NAPI (add them with step 6
on a day they trade and agree). The listed companies, with their symbols and Arabic / English names: POST
`https://www.msx.om/companies.aspx/List` (body `{}`; `Listed` "1" = listed now). `bourse.part.py` keeps its own list of names (no
symbol) for the page without prices; it is never a source of symbols.
1. List the rows: `symbol`, `exchange`, `as_of_date`, `source_url`, `cross_check_url` of every `REAL.market` row in `data/real.js`.
2. Open each row's source page TODAY: the exchange's own data, as the row's page `https://www.msx.om/snapshot.aspx?s=<symbol>`
   loads it: POST `https://www.msx.om/snapshot.aspx/company` with the body `{ 'Symbol': '<symbol>' }` (`ClosePrice`, `Change` = the
   day's %, `NoOfTrades` of the last session), and the date of that session: POST `https://www.msx.om/api.aspx/MarketTodayDateTime`
   (`AsOnDateEn`). The MSX 30 Index: POST `https://www.msx.om/api.aspx/MarketToday` (`MSX30`, `ChangeValue`: the day's % =
   ChangeValue / (MSX30 − ChangeValue) × 100; the row's page is `https://www.msx.om/`). Check each against TradingView's quote feed
   `https://scanner.tradingview.com/symbol?symbol=MSX:<symbol>&fields=close,change,time&no_404=true` (`time` = the date of the
   daily bar). A stock with `NoOfTrades` 0 did not trade that session: its close is its last trade's, so write the date of that
   trade only when TradingView shows the same close and its bar date; otherwise leave the stock out.
   A stock that did not trade keeps the date of its last trade (that is the date you write).
3. Write `market.json` in the scratch directory: `[{"symbol", "close", "change_pct", "as_of_date" (YYYY-MM-DD of that close),
   "source_url" (https, the page you read)}]`; pass the row's `cross_check_url` again only when it agreed today (otherwise the
   script clears it).
4. Rules: only numbers read on a page opened today. A page that does not open, does not show the number, disagrees with its
   cross-check, or shows a date older than the stored one → leave that symbol out (it stays as it is, with its own date): never
   estimate, never copy another day. On Fridays, Saturdays and holidays there is no new close: the date simply stays the last
   trading day (re-running is harmless).
5. `python3 -I tools/daily_media/merge.py . <scratch dir>` (with or without `new-*.json`). `market.json` updates only `close`,
   `change_pct`, `as_of_date`, `source_url` (and `cross_check_url`) of rows that exist, keeps the names, and refuses an unknown symbol,
   a close that is not a positive number, a change outside −30…30 %, a date in the future or older than the stored one, a non-https
   source. It prints and writes `<scratch dir>/market-report.txt` (OK / NEW / DROP / SAME per symbol).
6. A NEW row (a stock or an index of MSX that `REAL.market` does not have yet, e.g. a newly listed industrial company): add it with
   `new-market.json` in the same scratch directory, `[{"symbol", "type" ("stock"|"index"), "name_ar", "name_en" (the company's name as
   the exchange lists it), "sector_ar", "sector_en" (one of the sectors of `bourse.part.py`, e.g. «مواد البناء» / Building materials;
   "" for an index), "exchange": "MSX", "currency" (a stock: "OMR", the quote currency of its page; an index: null), "close",
   "change_pct", "as_of_date", "source_url", "cross_check_url"}]`, every number read on the symbol's own page TODAY exactly as in
   step 2. The script refuses a symbol that exists (its close goes into `market.json`), another exchange, a missing Arabic or English
   name, another currency, a close older than 14 days and everything step 5 refuses. Never add a row whose page does not open, and
   never remove one (a delisted company: tell the owner).
7. Commit `data/real.js` with the rest of the daily update («Daily update: … N market closes (as of YYYY-MM-DD)»); the checks of
   step 6 above apply. After the deploy, look at the home ticker and `/bourse/` (and `?lang=en`): the date shown is the new one.
