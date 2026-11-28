#!/usr/bin/env python3
"""Points madeinomangate.com and www.madeinomangate.com at the Pages project. Run "apply" only on the owner's word for Oman (not given yet:
   docs/OWNER-TODO.md); the approvals quoted below were given for the UAE platform and are kept as the description of each mode.
   MODE=check  (default): reads only — the zone, the records of @ and www, the Workers routes of the zone — into the job summary.
   MODE=apply : replaces ONLY the A / AAAA / CNAME records named madeinomangate.com and www.madeinomangate.com by one proxied CNAME each to
                madeinomangate.pages.dev (the old records are printed first, so they can be put back). MX, TXT (SPF / DKIM / Resend) and every
                other record are never touched. Workers routes are only listed, unless ROUTE_IDS names the ones to remove.
   MODE=drop-v-redirect : deletes ONLY the zone rule(s) that add the "_v" cache-busting query (UAE owner approval: «امسحها في
                الاتنين»): a rewrite whose ONLY change is a query expression containing "_v=", or a redirect whose target contains "_v=". Each rule
                is printed in full before it is deleted and its ruleset is printed after; every other rule (robots.txt rewrite, firewall, rate
                limit, managed) is refused and stays.
   Token: CLOUDFLARE_API_TOKEN (GitHub secret, never printed)."""
import json, os, sys, urllib.request, urllib.error

ZONE_NAME, TARGET = "madeinomangate.com", "madeinomangate.pages.dev"
NAMES = [ZONE_NAME, "www." + ZONE_NAME]
TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
MODE = os.environ.get("MODE", "check").strip().lower()
ROUTE_IDS = [x.strip() for x in os.environ.get("ROUTE_IDS", "").split(",") if x.strip()]
SUM = os.environ.get("GITHUB_STEP_SUMMARY") or ""
out = []


def say(s=""):
    print(s, flush=True)
    out.append(s)


def cf(method, path, body=None):
    req = urllib.request.Request("https://api.cloudflare.com/client/v4" + path, method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={"Authorization": "Bearer " + TOKEN, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode() or "{}")
        except Exception:
            return {"success": False, "errors": [{"code": e.code, "message": str(e)}]}


def errs(j):
    return "; ".join("%s %s" % (x.get("code"), x.get("message")) for x in (j.get("errors") or [])) or "?"


def v_rule(x):
    """True only for a rule whose whole job is to add the `_v` query (rewrite of the query alone, or a redirect to a `_v` target)."""
    ap = x.get("action_parameters") or {}
    if x.get("action") == "rewrite":
        uri = ap.get("uri") or {}
        q = uri.get("query") or {}
        txt = (q.get("expression") or "") + (q.get("value") or "")
        return set(ap.keys()) == {"uri"} and set(uri.keys()) == {"query"} and "_v=" in txt
    if x.get("action") == "redirect":
        t = (ap.get("from_value") or {}).get("target_url") or {}
        return "_v=" in (t.get("expression") or "") + (t.get("value") or "")
    return False


def drop_v(zid):
    say("")
    say("#### drop-v-redirect")
    rs = cf("GET", "/zones/%s/rulesets" % zid)
    if not rs.get("success"):
        say("- rulesets: cannot read (%s)" % errs(rs))
        return 2
    found = 0
    for r in rs.get("result") or []:
        if r.get("kind") != "zone" or r.get("phase") not in ("http_request_transform", "http_request_dynamic_redirect"):
            continue
        d = cf("GET", "/zones/%s/rulesets/%s" % (zid, r["id"]))
        for x in (d.get("result") or {}).get("rules") or []:
            if not v_rule(x):
                if "_v" in json.dumps(x.get("action_parameters") or {}):
                    say("- REFUSED (mentions _v but does more than add it, left untouched): %s" % json.dumps(x))
                continue
            found += 1
            say("- rule to delete (ruleset `%s` phase %s id=%s):" % (r.get("name"), r.get("phase"), r["id"]))
            say("  `%s`" % json.dumps(x, ensure_ascii=False))
            dl = cf("DELETE", "/zones/%s/rulesets/%s/rules/%s" % (zid, r["id"], x["id"]))
            if not dl.get("success"):
                say("- delete rule %s: FAILED %s" % (x["id"], errs(dl)))
                return 1
            say("- delete rule %s: ok" % x["id"])
            a = cf("GET", "/zones/%s/rulesets/%s" % (zid, r["id"]))
            say("- ruleset `%s` after (%d rule(s)):" % (r.get("name"), len((a.get("result") or {}).get("rules") or [])))
            for y in (a.get("result") or {}).get("rules") or []:
                say("  - %s %s enabled=%s id=%s expr=`%s` params=`%s`" % (y.get("action"), y.get("description") or "", y.get("enabled"), y.get("id"),
                    (y.get("expression") or "")[:300], json.dumps(y.get("action_parameters") or {})[:300]))
    if not found:
        say("- no rule adds `_v` (nothing deleted)")
    return 0


def main():
    if not TOKEN:
        say("no CLOUDFLARE_API_TOKEN (main branch only)")
        return 3
    z = cf("GET", "/zones?name=" + ZONE_NAME)
    if not z.get("success") or not z.get("result"):
        say("### zone %s: not reachable with this token (%s)" % (ZONE_NAME, errs(z) if not z.get("success") else "not in this account / no permission"))
        return 2
    zone = z["result"][0]
    zid = zone["id"]
    say("### zone %s — status %s, plan %s" % (ZONE_NAME, zone.get("status"), (zone.get("plan") or {}).get("name")))
    recs = []
    for n in NAMES:
        j = cf("GET", "/zones/%s/dns_records?name=%s&per_page=100" % (zid, n))
        if not j.get("success"):
            say("- records of %s: cannot read (%s)" % (n, errs(j)))
            return 2
        recs += j["result"]
    say("#### records of @ and www (before)")
    for r in recs:
        say("- %s `%s` -> `%s` proxied=%s ttl=%s id=%s" % (r["type"], r["name"], r["content"], r.get("proxied"), r.get("ttl"), r["id"]))
    j = cf("GET", "/zones/%s/workers/routes" % zid)
    say("#### Workers routes of the zone")
    if j.get("success"):
        for r in j.get("result") or []:
            say("- `%s` -> script `%s` id=%s" % (r.get("pattern"), r.get("script") or "(none)", r.get("id")))
        if not j.get("result"):
            say("- (none)")
    else:
        say("- cannot read (%s)" % errs(j))
    # read only: zone rules that can change a URL before it reaches Pages
    say("#### zone rules (read only)")
    rs = cf("GET", "/zones/%s/rulesets" % zid)
    if rs.get("success"):
        for r in rs.get("result") or []:
            if r.get("kind") != "zone":
                continue
            d = cf("GET", "/zones/%s/rulesets/%s" % (zid, r["id"]))
            rules = (d.get("result") or {}).get("rules") or []
            say("- ruleset `%s` phase %s id=%s: %d rule(s)" % (r.get("name"), r.get("phase"), r["id"], len(rules)))
            for x in rules:
                say("  - %s %s enabled=%s id=%s expr=`%s` params=`%s`" % (x.get("action"), x.get("description") or "", x.get("enabled"), x.get("id"),
                    (x.get("expression") or "")[:300], json.dumps(x.get("action_parameters") or {})[:300]))
    else:
        say("- rulesets: cannot read (%s)" % errs(rs))
    pr = cf("GET", "/zones/%s/pagerules" % zid)
    if pr.get("success"):
        for x in pr.get("result") or []:
            say("- page rule %s status=%s targets=`%s` actions=`%s`" % (x.get("id"), x.get("status"), json.dumps(x.get("targets"))[:200], json.dumps(x.get("actions"))[:300]))
        if not pr.get("result"):
            say("- page rules: (none)")
    else:
        say("- page rules: cannot read (%s)" % errs(pr))
    bm = cf("GET", "/zones/%s/bot_management" % zid)
    say("- bot management: %s" % (json.dumps(bm.get("result"))[:400] if bm.get("success") else "cannot read (%s)" % errs(bm)))
    if MODE == "drop-v-redirect":
        return drop_v(zid)
    if MODE != "apply":
        say("")
        say("(check only: nothing was changed)")
        return 0
    say("")
    say("#### apply")
    for n in NAMES:
        mine = [r for r in recs if r["name"] == n and r["type"] in ("A", "AAAA", "CNAME")]
        if len(mine) == 1 and mine[0]["type"] == "CNAME" and mine[0]["content"] == TARGET and mine[0].get("proxied"):
            say("- %s: already CNAME -> %s" % (n, TARGET))
            continue
        for r in mine:
            d = cf("DELETE", "/zones/%s/dns_records/%s" % (zid, r["id"]))
            say("- delete %s %s -> %s: %s" % (r["type"], n, r["content"], "ok" if d.get("success") else "FAILED " + errs(d)))
            if not d.get("success"):
                return 1
        c = cf("POST", "/zones/%s/dns_records" % zid, {"type": "CNAME", "name": n, "content": TARGET, "proxied": True, "ttl": 1,
                                                      "comment": "Cloudflare Pages madeinomangate (owner request)"})
        say("- create CNAME %s -> %s proxied: %s" % (n, TARGET, "ok" if c.get("success") else "FAILED " + errs(c)))
        if not c.get("success"):
            return 1
    for rid in ROUTE_IDS:
        d = cf("DELETE", "/zones/%s/workers/routes/%s" % (zid, rid))
        say("- remove Workers route %s: %s" % (rid, "ok" if d.get("success") else "FAILED " + errs(d)))
    return 0


rc = main()
if SUM:
    try:
        with open(SUM, "a", encoding="utf-8") as f:
            f.write("\n".join(out) + "\n")
    except Exception:
        pass
sys.exit(rc)
