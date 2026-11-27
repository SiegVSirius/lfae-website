"""Phase 1 - URL discovery for lifeforall-europe.org.

Combines robots.txt, sitemaps (recursive) and a Playwright BFS crawl of internal
links (DOM anchors incl. hidden nav/dropdown/footer links). Throttled, same-host only.

Usage:  python scripts/discover.py            (run from site-audit/)
Output: urls.json, sitemap-tree.md, discovery-log.txt
"""
import json, re, time, sys, xml.etree.ElementTree as ET
from collections import defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode, urljoin

import requests
from playwright.sync_api import sync_playwright

BASE = "https://lifeforall-europe.org/"
HOST = "lifeforall-europe.org"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36")
DELAY = 0.8            # seconds between requests (~1.25 req/s)
MAX_PAGES = 500        # stop and ask beyond this
OUT = Path(__file__).resolve().parent.parent

TRACKING = re.compile(r"^(utm_.*|fbclid|gclid|msclkid|mc_cid|mc_eid|_ga|ref|igshid|_hs.*)$", re.I)
SKIP_PATH = re.compile(r"^/(wp-admin|wp-login\.php|wp-json|xmlrpc\.php|feed|comments/feed|wp-content/plugins)|/feed/?$|/trackback/?$", re.I)
DOC_EXT = re.compile(r"\.(pdf|docx?|xlsx?|pptx?|zip|jpe?g|png|gif|webp|svg|mp4|mp3|webm|ics|txt|xml|css|js)$", re.I)

log_lines = []
def log(*a):
    s = " ".join(str(x) for x in a)
    print(s, flush=True); log_lines.append(s)

def is_internal(u):
    h = (urlsplit(u).hostname or "").lower()
    return h == HOST or h == "www." + HOST

def is_subdomain(u):
    h = (urlsplit(u).hostname or "").lower()
    return h.endswith("." + HOST) and h != "www." + HOST

def normalize(u):
    p = urlsplit(u)
    host = (p.hostname or "").lower().removeprefix("www.")
    q = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if not TRACKING.match(k)]
    path = re.sub(r"/{2,}", "/", p.path or "/")
    if not DOC_EXT.search(path) and not path.endswith("/"):
        path += "/"            # WordPress canonical form uses trailing slash
    return urlunsplit(("https", host, path, urlencode(q), ""))

session = requests.Session()
session.headers["User-Agent"] = UA

def fetch_text(url, timeout=20):
    try:
        r = session.get(url, timeout=timeout)
        return r.status_code, r.text
    except Exception as e:
        return None, str(e)
    finally:
        time.sleep(DELAY)

# ---------- robots + sitemaps ----------
def read_sitemaps():
    st, robots = fetch_text(BASE + "robots.txt")
    sitemaps = re.findall(r"(?im)^sitemap:\s*(\S+)", robots or "") if st == 200 else []
    disallow = re.findall(r"(?im)^disallow:\s*(\S*)", robots or "") if st == 200 else []
    for s in ("sitemap.xml", "wp-sitemap.xml", "sitemap_index.xml"):
        if BASE + s not in sitemaps:
            sitemaps.append(BASE + s)
    seen, queue, urls, report = set(), deque(sitemaps), {}, []
    while queue:
        sm = queue.popleft()
        if sm in seen: continue
        seen.add(sm)
        st, body = fetch_text(sm)
        entry = {"sitemap": sm, "status": st, "urls": 0}
        if st == 200 and body.lstrip().startswith("<"):
            try:
                root = ET.fromstring(body.encode("utf-8"))
                ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
                for loc in root.findall("s:sitemap/s:loc", ns):
                    queue.append(loc.text.strip())
                for u in root.findall("s:url", ns):
                    loc = u.find("s:loc", ns).text.strip()
                    lm = u.find("s:lastmod", ns)
                    urls[normalize(loc)] = {"raw": loc, "lastmod": lm.text if lm is not None else None, "sitemap": sm}
                    entry["urls"] += 1
            except ET.ParseError as e:
                entry["error"] = f"XML parse error: {e}"
        elif st is None:
            entry["error"] = body[:200]
        report.append(entry)
        log("sitemap", sm, st, entry.get("urls"), entry.get("error", ""))
    return {"robots_status": st, "robots_disallow": disallow, "declared_sitemaps": sitemaps, "sitemaps": report}, urls

# ---------- crawl ----------
LINK_JS = r"""
() => Array.from(document.querySelectorAll('a[href], link[rel=alternate][hreflang]')).map(a => {
  if (a.tagName === 'LINK') return {href: a.href, text: 'hreflang:' + a.hreflang, region: 'hreflang'};
  const region = a.closest('header,[role=banner]') ? 'header'
    : a.closest('nav,[role=navigation]') ? 'nav'
    : a.closest('footer,[role=contentinfo]') ? 'footer'
    : a.closest('aside') ? 'sidebar' : 'main';
  return {href: a.href, text: (a.innerText || a.getAttribute('aria-label') || a.title || '').trim().slice(0,120), region};
})
"""

def crawl(seed_urls):
    pages = {}
    inlinks = defaultdict(set)
    external = defaultdict(set)
    subdomains = defaultdict(set)
    other_schemes = defaultdict(set)   # mailto, tel, etc.
    documents = defaultdict(set)
    skipped = defaultdict(set)
    queue = deque(dict.fromkeys([normalize(BASE)] + list(seed_urls)))
    queued = set(queue)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(user_agent=UA, viewport={"width": 1440, "height": 900}, locale="en-GB")
        page = ctx.new_page()
        while queue:
            if len(pages) >= MAX_PAGES:
                log(f"!! MAX_PAGES={MAX_PAGES} reached, stopping crawl; {len(queue)} still queued")
                break
            url = queue.popleft()
            rec = {"url": url, "status": None, "final_url": None, "redirect_chain": [], "content_type": None, "title": None, "error": None}
            try:
                resp = page.goto(url, wait_until="domcontentloaded", timeout=45000)
                try: page.wait_for_load_state("networkidle", timeout=15000)
                except Exception: rec["note"] = "networkidle timeout"
                if resp:
                    chain, r = [], resp.request.redirected_from
                    while r:
                        chain.insert(0, r.url); r = r.redirected_from
                    rec.update(status=resp.status, final_url=page.url, redirect_chain=chain,
                               content_type=resp.headers.get("content-type"))
                rec["title"] = page.title()
                links = page.evaluate(LINK_JS) if "html" in (rec["content_type"] or "html") else []
            except Exception as e:
                rec["error"] = str(e).splitlines()[0][:300]
                links = []
            pages[url] = rec
            log(f"[{len(pages):>3}] {rec['status']} {url}" + (f" -> {rec['final_url']}" if rec['final_url'] and normalize(rec['final_url']) != url else "") + (f" ERR {rec['error']}" if rec['error'] else ""))
            # if redirected to another internal URL, make sure the target is crawled
            if rec["final_url"] and is_internal(rec["final_url"]):
                tgt = normalize(rec["final_url"])
                if tgt != url and tgt not in queued:
                    queued.add(tgt); queue.append(tgt)
            for l in links:
                href = l["href"]
                sch = urlsplit(href).scheme.lower()
                if sch in ("mailto", "tel", "javascript", "sms", "whatsapp"):
                    other_schemes[href].add(url); continue
                if sch not in ("http", "https"): continue
                if is_internal(href):
                    n = normalize(href)
                    path = urlsplit(n).path
                    if SKIP_PATH.search(path) or urlsplit(n).query and re.search(r"replytocom|share=|print=", urlsplit(n).query):
                        skipped[n].add(url); continue
                    if DOC_EXT.search(path):
                        documents[n].add(url); continue
                    inlinks[n].add(url)
                    if n not in queued:
                        queued.add(n); queue.append(n)
                elif is_subdomain(href):
                    subdomains[href.split("#")[0]].add(url)
                else:
                    external[href.split("#")[0]].add(url)
            time.sleep(DELAY)
        browser.close()
    return pages, inlinks, external, subdomains, other_schemes, documents, skipped

def check_docs(documents):
    res = {}
    for u in documents:
        try:
            r = session.head(u, timeout=20, allow_redirects=True)
            if r.status_code in (405, 403):
                r = session.get(u, timeout=20, stream=True); r.close()
            res[u] = {"status": r.status_code, "content_type": r.headers.get("content-type"), "bytes": r.headers.get("content-length")}
        except Exception as e:
            res[u] = {"status": None, "error": str(e)[:200]}
        time.sleep(DELAY)
    return res

def section_of(u):
    parts = [p for p in urlsplit(u).path.split("/") if p]
    return "/" + parts[0] + "/" if parts else "/"

def tree_md(urls, pages):
    tree = {}
    for u in sorted(urls):
        node = tree
        for p in [p for p in urlsplit(u).path.split("/") if p]:
            node = node.setdefault(p, {})
    lines = ["# Site tree — lifeforall-europe.org", "",
             f"_Generated {datetime.now(timezone.utc).isoformat(timespec='seconds')} by scripts/discover.py. "
             "Path hierarchy of all live (2xx) HTML pages; titles in quotes._", "", "```", "/  \"" + (pages.get(normalize(BASE), {}).get("title") or "") + "\""]
    def walk(node, prefix, path):
        keys = list(node)
        for i, k in enumerate(keys):
            last = i == len(keys) - 1
            p = path + k + "/"
            t = pages.get("https://" + HOST + p, {}).get("title")
            lines.append(f"{prefix}{'└── ' if last else '├── '}{k}/" + (f'  "{t}"' if t else "  (no page at this level)"))
            walk(node[k], prefix + ("    " if last else "│   "), p)
    walk(tree, "", "/")
    lines.append("```")
    return "\n".join(lines)

def main():
    log("== robots + sitemaps")
    robots_info, sm_urls = read_sitemaps()
    log(f"sitemap URLs: {len(sm_urls)}")
    log("== crawl")
    pages, inlinks, external, subdomains, other, documents, skipped = crawl(sm_urls.keys())
    log("== check documents", len(documents))
    doc_status = check_docs(documents)

    ok_html = {u for u, r in pages.items() if r["status"] and 200 <= r["status"] < 300
               and normalize(r["final_url"] or u) == u and "html" in (r["content_type"] or "")}
    linked = set(inlinks)
    orphans = sorted(u for u in sm_urls if u not in linked and u != normalize(BASE))
    broken = [{"url": u, "status": r["status"], "error": r["error"], "linked_from": sorted(inlinks.get(u, []))}
              for u, r in pages.items() if r["error"] or (r["status"] and r["status"] >= 400)]
    broken += [{"url": u, "status": d.get("status"), "error": d.get("error"), "linked_from": sorted(documents[u]), "kind": "document"}
               for u, d in doc_status.items() if not d.get("status") or d["status"] >= 400]
    redirects = [{"from": u, "to": r["final_url"], "status": r["status"], "chain": r["redirect_chain"]}
                 for u, r in pages.items() if r["final_url"] and normalize(r["final_url"]) != u]
    not_in_sitemap = sorted(u for u in ok_html if u not in sm_urls)

    by_section = defaultdict(list)
    for u in sorted(ok_html): by_section[section_of(u)].append(u)

    out = {
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "base": BASE, "robots": robots_info,
        "summary": {
            "crawled": len(pages), "live_html_pages": len(ok_html), "sitemap_urls": len(sm_urls),
            "redirects": len(redirects), "broken": len(broken), "orphans_in_sitemap_not_linked": len(orphans),
            "live_pages_not_in_sitemap": len(not_in_sitemap), "documents": len(documents),
            "external_links": len(external), "subdomain_links": len(subdomains),
            "by_section": {k: len(v) for k, v in sorted(by_section.items())},
        },
        "pages": [{**r, "in_sitemap": u in sm_urls, "sitemap_lastmod": sm_urls.get(u, {}).get("lastmod"),
                   "inlink_count": len(inlinks.get(u, [])), "linked_from": sorted(inlinks.get(u, []))[:50],
                   "section": section_of(u)} for u, r in sorted(pages.items())],
        "redirects": redirects, "broken": broken, "orphans": orphans, "not_in_sitemap": not_in_sitemap,
        "documents": [{"url": u, **doc_status.get(u, {}), "linked_from": sorted(s)} for u, s in sorted(documents.items())],
        "subdomain_links": [{"url": u, "linked_from": sorted(s)} for u, s in sorted(subdomains.items())],
        "external_links": [{"url": u, "count": len(s), "linked_from": sorted(s)} for u, s in sorted(external.items())],
        "other_links": [{"url": u, "linked_from": sorted(s)} for u, s in sorted(other.items())],
        "skipped_internal": [{"url": u, "linked_from": sorted(s)[:10]} for u, s in sorted(skipped.items())],
    }
    (OUT / "urls.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    (OUT / "sitemap-tree.md").write_text(tree_md(ok_html, pages), encoding="utf-8")
    (OUT / "discovery-log.txt").write_text("\n".join(log_lines), encoding="utf-8")
    log(json.dumps(out["summary"], indent=2))

if __name__ == "__main__":
    main()
