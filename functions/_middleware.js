/* The gate in front of every page of Made in Oman Gate (owner 2026-11-26: «الأمان والـ FIREWALL», like Made in Egypt Gate).
   Runs on the paths of _routes.json (pages and functions; the pictures, media and data files are served directly with _headers):
   - exploit scanners and secret-file probes (wp-login, xmlrpc, .env, .git, phpmyadmin, server-status, backups …) → 404, counted;
   - site-copying programs (HTTrack, WebCopier, SiteSucker, Wget, WebZIP, Offline Explorer, Teleport, scrapy, python-requests …)
     asking for a page → 403, counted (functions/_lib/guard.js e-mails the owner at most once an hour);
   - methods other than GET / HEAD on a page → 405 (the APIs under /api/ answer for themselves);
   - every answer gets the security headers (Pages does not apply _headers to Function responses), and the page rules of _headers
     (noindex on *.pages.dev and on the private pages, no-store on the payment pages).
   Search engines, browsers, Anam's tool calls (/api/…) and the deploy's smoke test (curl) are never refused here. */
import { blocked } from "./_lib/guard.js";

const PROBE = /(^|\/)(wp-login\.php|xmlrpc\.php|wp-admin|wp-content|wp-includes|wp-json|\.env|\.git|\.svn|\.hg|\.DS_Store|phpmyadmin|pma|adminer|phpunit|cgi-bin|\.aws|\.ssh|server-status|server-info|config\.php|configuration\.php|web\.config|composer\.(json|lock)|package-lock\.json|\.npmrc|\.htaccess|\.htpasswd|id_rsa|vendor\/|actuator|boaform|HNAP1|owa\/|ecp\/|autodiscover)($|[\/?#.])|\.(sql|sqlite|db|bak|old|orig|swp|tar|tgz|gz|7z|rar|zip|log|ini|pem|key|crt)$/i;
export const COPIER = /(HTTrack|WebCopier|SiteSucker|\bWget\b|WebZIP|Offline Explorer|Teleport ?Pro|WebReaper|BlackWidow|WebStripper|SiteSnagger|WebWhacker|Website ?Extractor|Website ?Downloader|Web ?Downloader|Website Ripper|grab-site|scrapy|python-requests|python-urllib|aiohttp|httpx|Go-http-client|libwww-perl|\bJava\/|okhttp|node-fetch|axios\/|PhantomJS|Nutch|Heritrix|ia_archiver|archive\.org_bot|MJ12bot|AhrefsBot|SemrushBot|DotBot|PetalBot|MegaIndex|BLEXBot|Bytespider|DataForSeoBot|SeekportBot|Barkrowler)/i;
const SEC = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), geolocation=(), payment=(), usb=(), serial=()",
  "Strict-Transport-Security": "max-age=15552000",
  "Content-Security-Policy": "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "X-Permitted-Cross-Domain-Policies": "none",
};
const plain = (status, text, extra) => new Response(text, { status, headers: { ...SEC, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", ...(extra || {}) } });

const APEX = "madeinomangate.com", HOST = "www." + APEX;   // the canonical address is www.madeinomangate.com (owner 2026-11-28)

/* English pages (owner 2026-11-28: «تظهر في جوجل»): the English version of a page is the same page with ?lang=en (data/i18n.js translates
   it in the browser). So that a search engine sees it as its own page — the pair of the Arabic one in hreflang — its head is given here:
   <html lang="en" dir="ltr">, its own canonical and og:url (the clean address + ?lang=en), og:locale en_US, and the English <title> and
   description of /seo-en.json (seo.part.py seo_en, from the site's dictionary; a page without an English text keeps its Arabic one, which
   the browser then translates). Memo per isolate, 10 minutes. */
let SEOEN = null, SEOEN_T = 0;
async function seoEn(env, url) {
  if (SEOEN && Date.now() - SEOEN_T < 6e5) return SEOEN;
  SEOEN = {};
  try { const r = env && env.ASSETS ? await env.ASSETS.fetch(new URL("/seo-en.json", url.origin)) : null; if (r && r.ok) { const j = await r.json(); if (j && typeof j === "object") SEOEN = j; } } catch (e) { /* no map: the Arabic texts stay */ }
  SEOEN_T = Date.now();
  return SEOEN;
}
export function pageKey(path) {
  let p = path.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  if (p === "/index" || p === "/home") p = "/";
  return p;
}
const escAttr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function enHead(html, path, m) {
  const i = html.indexOf("</head>");
  if (i < 0) return html;
  let h = html.slice(0, i);
  const key = pageKey(path), canon = "https://" + HOST + (key === "/" ? "/" : key) + "?lang=en";
  h = h.replace(/<html lang="ar" dir="rtl">/, '<html lang="en" dir="ltr">')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, "$1" + canon + "$2")
    .replace(/(<meta property="og:url" content=")[^"]*(")/, "$1" + canon + "$2")
    .replace(/<meta property="og:locale" content="ar_QA">/, '<meta property="og:locale" content="en_US">')
    .replace(/<meta property="og:locale:alternate" content="en_US">/, '<meta property="og:locale:alternate" content="ar_QA">');
  if (m && typeof m.t === "string" && m.t) {
    const t = escAttr(m.t);
    h = h.replace(/<title>[^<]*<\/title>/, "<title>" + t + "</title>")
      .replace(/(<meta property="og:title" content=")[^"]*(")/, "$1" + t + "$2").replace(/(<meta name="twitter:title" content=")[^"]*(")/, "$1" + t + "$2");
  }
  if (m && typeof m.d === "string" && m.d) {
    const d = escAttr(m.d);
    h = h.replace(/(<meta name="description" content=")[^"]*(")/, "$1" + d + "$2")
      .replace(/(<meta property="og:description" content=")[^"]*(")/, "$1" + d + "$2").replace(/(<meta name="twitter:description" content=")[^"]*(")/, "$1" + d + "$2");
  }
  return h + html.slice(i);
}

export async function onRequest(context) {
  const { request, env } = context, url = new URL(request.url), path = url.pathname, m = request.method;
  const wait = context.waitUntil ? x => context.waitUntil(x) : null;
  const api = path === "/api" || path.startsWith("/api/");
  // the bare domain → www in one 301 (path and query kept); only GET / HEAD, so no form or API call is re-sent
  if (url.hostname.toLowerCase() === APEX && (m === "GET" || m === "HEAD"))
    return new Response(null, { status: 301, headers: { Location: "https://" + HOST + path + url.search, "Cache-Control": "public, max-age=86400" } });
  if (PROBE.test(path) && !path.startsWith("/media/")) { await blocked(env, request, "probe", wait); return plain(404, "Not found"); }
  if (!api) {
    if (m !== "GET" && m !== "HEAD") return plain(405, "Method not allowed", { Allow: "GET, HEAD" });
    if (COPIER.test(request.headers.get("User-Agent") || "")) { await blocked(env, request, "copier", wait); return plain(403, "Forbidden"); }
  }
  const res = await context.next();
  if (api) return res;
  const h = new Headers(res.headers);
  for (const k in SEC) if (!h.has(k)) h.set(k, SEC[k]);
  let body = res.body;
  if (m === "GET" && res.status === 200 && url.searchParams.get("lang") === "en" && /^text\/html/i.test(h.get("Content-Type") || "") && !/^\/(pay|pay-admin|advisor|dashboard)(\.html)?$/.test(path)) {
    body = enHead(await res.text(), path, (await seoEn(env, url))[pageKey(path)]);
    h.delete("Content-Length"); h.set("Content-Language", "en");
    const et = h.get("ETag"); if (et) h.set("ETag", 'W/"en-' + et.replace(/^W\//, "").replace(/"/g, "") + '"');
  }
  if (/\.pages\.dev$/i.test(url.hostname) || /^\/(pay|pay-admin|advisor|dashboard)(\.html)?$/.test(path)) h.set("X-Robots-Tag", "noindex, nofollow");
  if (/^\/pay(-admin)?(\.html)?$/.test(path)) { h.set("Cache-Control", "no-store"); h.set("Referrer-Policy", "no-referrer"); }
  return new Response(body, { status: res.status, statusText: res.statusText, headers: h });
}
