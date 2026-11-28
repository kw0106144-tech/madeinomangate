#!/usr/bin/env python3
"""Cloudflare firewall for madeinomangate.com, the same layers as Made in Egypt Gate (docs there: the Egypt security notes; owner approval
   2026-11-26 «موافق»). MODE=check (default) reads and prints only; MODE=apply sets; MODE=remove takes OUR rules away again.
   - zone settings: Always Use HTTPS on, minimum TLS 1.2, TLS 1.3 on (the site already sends HSTS itself);
   - WAF managed rules: the Cloudflare Free Managed Ruleset (updated by Cloudflare);
   - WAF custom rules (ours start with "MOM-"; the owner's own rules are kept as they are):
       MOM-1 block the IPs of the list mqa_blocklist (Spamhaus DROP, abuse.ch Feodo, Emerging Threats compromised — public IPv4 only);
       MOM-2 block exploit scanners and secret-file probes (wp-login, xmlrpc, .env, .git, phpmyadmin, cgi-bin, server-status, backups …);
       MOM-3 block unusual HTTP methods;
       MOM-4 block requests without a User-Agent to the sign-in, forms and payment APIs (never Reem's / Salem's tool calls);
       MOM-5 managed challenge on the owner's review page (pay-admin) for cloud-hosting networks;
   - rate limiting: at most 15 POST requests per 10 s per IP on /api/auth/, /api/inquiries and /api/pay/ (blocked 10 s);
   - the IP list mqa_blocklist is (re)filled from the public feeds at every apply (the weekly schedule of firewall.yml keeps it current);
     never emptied when the feeds fail or return fewer than 50 entries.
   Token: CLOUDFLARE_API_TOKEN (never printed): Zone WAF / Zone Settings: Edit on the zone, Account Filter Lists: Edit."""
import ipaddress, json, os, re, sys, urllib.request, urllib.error

ZONE_NAME = "madeinomangate.com"
ACCOUNT = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "88c77c2b7595dd0ce510270175f69143")
TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
MODE = os.environ.get("MODE", "check").strip().lower()
SUM = os.environ.get("GITHUB_STEP_SUMMARY") or ""
LIST = "mqa_blocklist"
SHARED = "migate_blocklist"   # the account already has this list (Made in Egypt Gate): one list on the Free plan, so it is reused
FREE_MANAGED = "efb7b8c949ac4650a09736fc376e9aee"   # Cloudflare Free Managed Ruleset
FEEDS = ["https://www.spamhaus.org/drop/drop.txt", "https://feodotracker.abuse.ch/downloads/ipblocklist.txt",
         "https://rules.emergingthreats.net/blockrules/compromised-ips.txt"]
out = []


def say(s=""):
    print(s, flush=True)
    out.append(s)


def cf(method, path, body=None):
    req = urllib.request.Request("https://api.cloudflare.com/client/v4" + path, method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={"Authorization": "Bearer " + TOKEN, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=40) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode() or "{}")
        except Exception:
            return {"success": False, "errors": [{"code": e.code, "message": str(e)}]}


def errs(j):
    return "; ".join("%s %s" % (x.get("code"), x.get("message")) for x in (j.get("errors") or [])) or "?"


PROBE = ('(http.request.uri.path contains "/wp-login.php") or (http.request.uri.path contains "/xmlrpc.php") or '
         '(http.request.uri.path contains "/wp-admin") or (http.request.uri.path contains "/wp-content") or '
         '(http.request.uri.path contains "/.env") or (http.request.uri.path contains "/.git") or '
         '(http.request.uri.path contains "/phpmyadmin") or (http.request.uri.path contains "/phpunit") or '
         '(http.request.uri.path contains "/cgi-bin") or (http.request.uri.path contains "/.aws") or '
         '(http.request.uri.path contains "/server-status") or (http.request.uri.path contains "/.ssh") or '
         '(http.request.uri.path contains "/.htaccess") or (http.request.uri.path contains "/vendor/") or '
         '(ends_with(http.request.uri.path, ".sql")) or (ends_with(http.request.uri.path, ".bak")) or '
         '(ends_with(http.request.uri.path, ".zip") and not starts_with(http.request.uri.path, "/media/"))')
CLOUD_ASN = "{16509 14618 8075 15169 396982 14061 16276 24940 63949 20473 51167 45102 132203 9009 212238 36352 200019}"
RULES = [
    {"description": "MOM-1 block the IPs of the list mqa_blocklist", "action": "block", "expression": "(ip.src in $" + LIST + ")"},
    {"description": "MOM-2 block exploit scanners and secret-file probes", "action": "block", "expression": PROBE},
    {"description": "MOM-3 block unusual HTTP methods", "action": "block",
     "expression": 'not (http.request.method in {"GET" "HEAD" "POST" "OPTIONS" "PUT" "PATCH" "DELETE"})'},
    {"description": "MOM-4 block sign-in / forms / payment API requests without a User-Agent", "action": "block",
     "expression": '(len(http.user_agent) eq 0) and (starts_with(http.request.uri.path, "/api/auth") or starts_with(http.request.uri.path, "/api/inquiries") or starts_with(http.request.uri.path, "/api/pay"))'},
    {"description": "MOM-5 managed challenge on pay-admin for cloud-hosting networks", "action": "managed_challenge",
     "expression": '(starts_with(http.request.uri.path, "/pay-admin")) and (ip.src.asnum in ' + CLOUD_ASN + ')'},
]
RATE = {"description": "MOM-RL at most 15 POST per 10 s per IP on sign-in, forms and payments", "action": "block",
        "expression": '(http.request.method eq "POST") and (starts_with(http.request.uri.path, "/api/auth/") or starts_with(http.request.uri.path, "/api/inquiries") or starts_with(http.request.uri.path, "/api/pay/"))',
        "ratelimit": {"characteristics": ["ip.src", "cf.colo.id"], "period": 10, "requests_per_period": 15, "mitigation_timeout": 10}}


def entry(zid, phase):
    j = cf("GET", "/zones/%s/rulesets/phases/%s/entrypoint" % (zid, phase))
    if j.get("success"):
        return j["result"].get("rules") or []
    return None if any(e.get("code") in (10003,) for e in j.get("errors") or []) else ("ERR", errs(j))


def strip_ids(rules):
    keep = ("action", "expression", "description", "enabled", "action_parameters", "ratelimit", "logging")
    return [{k: v for k, v in r.items() if k in keep} for r in rules]


def put_phase(zid, phase, rules):
    j = cf("PUT", "/zones/%s/rulesets/phases/%s/entrypoint" % (zid, phase), {"rules": rules})
    return "ok" if j.get("success") else "FAILED " + errs(j)


def feed_ips():
    ips = set()
    for u in FEEDS:
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "mqa-firewall/1"}), timeout=40) as r:
                txt = r.read().decode("utf-8", "replace")
        except Exception as e:
            say("- feed %s: unreachable" % u.split("/")[2])
            continue
        n0 = len(ips)
        for line in txt.splitlines():
            m = re.match(r"\s*(\d{1,3}(?:\.\d{1,3}){3}(?:/\d{1,2})?)", line)
            if not m:
                continue
            try:
                net = ipaddress.ip_network(m.group(1), strict=False)
            except ValueError:
                continue
            if net.version == 4 and net.is_global and 8 <= net.prefixlen <= 32:
                ips.add(str(net) if net.prefixlen < 32 else str(net.network_address))
        say("- feed %s: %d entries" % (u.split("/")[2], len(ips) - n0))
    return sorted(ips)[:9500]


def main():
    if not TOKEN:
        say("no CLOUDFLARE_API_TOKEN (main branch only)")
        return 3
    z = cf("GET", "/zones?name=" + ZONE_NAME)
    if not z.get("success") or not z.get("result"):
        say("zone not reachable: " + errs(z))
        return 2
    zid = z["result"][0]["id"]
    say("### firewall of %s (mode %s)" % (ZONE_NAME, MODE))
    for s in ("always_use_https", "min_tls_version", "tls_1_3", "security_level"):
        j = cf("GET", "/zones/%s/settings/%s" % (zid, s))
        say("- setting %s = %s" % (s, j["result"].get("value") if j.get("success") else "cannot read (" + errs(j) + ")"))
    lists = cf("GET", "/accounts/%s/rules/lists" % ACCOUNT)
    all_lists = (lists.get("result") or []) if lists.get("success") else []
    shared = next((l for l in all_lists if l.get("name") == SHARED), None)
    lst = shared or next((l for l in all_lists if l.get("name") == LIST), None)
    say("- IP list %s: %s" % (lst["name"] if lst else LIST, ("%d items%s" % (lst.get("num_items", 0), " (the account's list, kept current by migate-shield: used, never rewritten here)" if shared else "")) if lst else ("not created yet" if lists.get("success") else "cannot read (" + errs(lists) + ")")))
    phases = {}
    for ph in ("http_request_firewall_custom", "http_ratelimit", "http_request_firewall_managed"):
        r = entry(zid, ph)
        if isinstance(r, tuple):
            say("- %s: cannot read (%s)" % (ph, r[1]))
            return 2
        phases[ph] = r or []
        say("- %s: %d rule(s)%s" % (ph, len(phases[ph]), "".join("\n  · " + (x.get("description") or x.get("action", "")) for x in phases[ph])))
    if MODE == "check":
        say("")
        say("(check only: nothing was changed)")
        return 0
    ours = lambda r: str(r.get("description") or "").startswith("MOM-")
    if MODE == "remove":
        for ph in ("http_request_firewall_custom", "http_ratelimit"):
            say("- %s without our rules: %s" % (ph, put_phase(zid, ph, strip_ids([r for r in phases[ph] if not ours(r)]))))
        say("- managed ruleset and zone settings left as they are")
        return 0
    say("")
    say("#### apply")
    for s, v in (("always_use_https", "on"), ("min_tls_version", "1.2"), ("tls_1_3", "on")):
        j = cf("PATCH", "/zones/%s/settings/%s" % (zid, s), {"value": v})
        say("- %s = %s: %s" % (s, v, "ok" if j.get("success") else "FAILED " + errs(j)))
    if not lst and lists.get("success"):
        j = cf("POST", "/accounts/%s/rules/lists" % ACCOUNT, {"name": LIST, "kind": "ip", "description": "Made in Oman Gate: public block lists (deploy/firewall.py)"})
        lst = j.get("result") if j.get("success") else None
        say("- create list %s: %s" % (LIST, "ok" if lst else "FAILED " + errs(j)))
    if lst and not shared:
        ips = feed_ips()
        if len(ips) >= 50:
            j = cf("PUT", "/accounts/%s/rules/lists/%s/items" % (ACCOUNT, lst["id"]), [{"ip": ip} for ip in ips])
            say("- list %s: %d entries %s" % (LIST, len(ips), "sent" if j.get("success") else "FAILED " + errs(j)))
        else:
            say("- list %s: feeds gave %d entries, list kept as it is" % (LIST, len(ips)))
    rules = [dict(r, expression=r["expression"].replace("$" + LIST, "$" + lst["name"]), description=r["description"].replace(LIST, lst["name"])) for r in RULES] if lst else RULES[1:]
    custom = strip_ids([r for r in phases["http_request_firewall_custom"] if not ours(r)]) + rules
    say("- custom rules (%d, ours first-in-name MOM-): %s" % (len(custom), put_phase(zid, "http_request_firewall_custom", custom)))
    rate = strip_ids([r for r in phases["http_ratelimit"] if not ours(r)])
    say("- rate limiting: %s" % (put_phase(zid, "http_ratelimit", rate + [RATE]) if not rate else "kept (the zone already has its own rate-limit rule)"))
    rs = cf("GET", "/zones/%s/rulesets" % zid)
    avail = [r for r in (rs.get("result") or []) if r.get("kind") == "managed" and r.get("phase") == "http_request_firewall_managed"]
    say("- managed rulesets this zone may run: " + (", ".join("%s (%s)" % (r.get("name"), r.get("id")) for r in avail) or "none listed"))
    free = next((r["id"] for r in avail if "free" in str(r.get("name", "")).lower()), None) or (avail[0]["id"] if len(avail) == 1 else FREE_MANAGED)
    if not any((r.get("action_parameters") or {}).get("id") == free for r in phases["http_request_firewall_managed"]):
        managed = strip_ids(phases["http_request_firewall_managed"]) + [{"action": "execute", "expression": "true", "description": "MOM-M Cloudflare Free Managed Ruleset", "action_parameters": {"id": free}}]
        say("- managed rules: %s" % put_phase(zid, "http_request_firewall_managed", managed))
    else:
        say("- managed rules: already deployed")
    return 0


rc = main()
if SUM:
    try:
        with open(SUM, "a", encoding="utf-8") as f:
            f.write("\n".join(out) + "\n")
    except Exception:
        pass
sys.exit(rc)
