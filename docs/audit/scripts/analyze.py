"""Aggregate per-page raw captures into analysis/*.json used by design-system.md, technical.md, content-ux.md.

Usage: python scripts/analyze.py   (run from site-audit/, after capture.py)
"""
import json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "analysis"; OUT.mkdir(exist_ok=True)
HOST = "lifeforall-europe.org"
sys.stdout.reconfigure(encoding="utf-8")

pages = sorted(p for p in (ROOT / "pages").iterdir() if p.is_dir())
load = lambda p, f: json.loads((p / f).read_text(encoding="utf-8"))

# ---------------- design ----------------
def merge(key):
    agg = defaultdict(lambda: {"count": 0, "ctx": Counter(), "pages": set()})
    for p in pages:
        for val, d in load(p, "styles.json")[key].items():
            a = agg[val]; a["count"] += d["count"]; a["ctx"].update(d["ctx"]); a["pages"].add(p.name)
    return sorted(({"value": k, "count": v["count"], "pages": len(v["pages"]), "top_ctx": v["ctx"].most_common(6)} for k, v in agg.items()),
                  key=lambda x: -x["count"])

design = {k: merge(k) for k in ("text_color", "bg_color", "border_color", "font_family", "font_size", "font_weight", "line_height",
                                 "letter_spacing", "radius", "shadow", "padding", "gap", "text_transform", "transition")}
css_vars, mq, faces, loaded, keyframes, sticky, overlays, hovers = {}, Counter(), {}, set(), set(), {}, {}, {}
for p in pages:
    s = load(p, "styles.json")
    css_vars.update(s["css_vars"]); mq.update(s["media_queries"]); loaded.update(s["loaded_fonts"]); keyframes.update(s["keyframes"])
    for f in s["font_faces"]: faces[(f["family"], f["weight"])] = f["src"][:150]
    for e in s["position_sticky_fixed"]: sticky[(e["tag"], e["cls"][:80], e["position"])] = e
    for o in s["overlays_on_load"]: overlays[o["cls"][:80]] = {**o, "page": p.name}
    for h in s["hover_probes"]:
        if h.get("changes"): hovers.setdefault(h["cls"][:80] or h["text"], h)
# typography by context: font-size for h1..h6/p/a/button
typo = defaultdict(Counter)
for p in pages:
    s = load(p, "styles.json")
    for key in ("font_size", "font_weight", "font_family", "line_height", "text_color"):
        for val, d in s[key].items():
            for ctx, n in d["ctx"].items():
                if ctx in ("h1", "h2", "h3", "h4", "h5", "h6", "p", "link", "button-link", "button", "li", "span", "form", "header:a", "footer:a", "footer:p", "footer:span"):
                    typo[f"{ctx}|{key}"][val] += n
design["by_context"] = {k: v.most_common(5) for k, v in sorted(typo.items())}
design["css_vars"] = css_vars
design["media_queries"] = mq.most_common()
design["font_faces"] = [{"family": k[0], "weight": k[1], "src": v} for k, v in faces.items()]
design["loaded_fonts"] = sorted(loaded)
design["keyframes"] = sorted(keyframes)
design["sticky_fixed"] = list(sticky.values())
design["overlays_on_load"] = list(overlays.values())
design["hover_effects"] = list(hovers.values())[:40]
(OUT / "design.json").write_text(json.dumps(design, indent=2, ensure_ascii=False, default=list), encoding="utf-8")

# ---------------- tech + performance ----------------
themes, plugins, hosts, headers = Counter(), Counter(), Counter(), {}
perf_rows, big_images = [], {}
for p in pages:
    n = load(p, "network.json"); m = load(p, "meta.json")
    headers = headers or n["doc_headers"]
    by_type = defaultdict(lambda: [0, 0])
    for r in n["requests"]:
        u = r["url"]; h = urlsplit(u).hostname or ""
        if not h.endswith(HOST): hosts[h] += 1
        mt = re.search(r"/wp-content/themes/([^/]+)/", u); mp = re.search(r"/wp-content/plugins/([^/]+)/", u)
        if mt: themes[mt.group(1)] += 1
        if mp: plugins[mp.group(1)] += 1
        bt = by_type[r.get("type", "?")]; bt[0] += 1; bt[1] += r.get("bytes", 0) or 0
        if r.get("type") == "image" and (r.get("body_bytes") or 0) > 150_000:
            big_images[u] = max(big_images.get(u, 0), r["body_bytes"])
    imgs = m["images"]
    oversized = [i for i in imgs if i["visible"] and i["rendered"][0] and i["natural"][0] > 2 * i["rendered"][0] and i["natural"][0] > 600]
    soup = BeautifulSoup((p / "rendered.html").read_text(encoding="utf-8"), "lxml")
    head = soup.head
    blocking_css = [l.get("href") for l in head.select("link[rel=stylesheet]") if l.get("media") in (None, "all", "screen")] if head else []
    blocking_js = [s.get("src") for s in head.select("script[src]") if not s.has_attr("defer") and not s.has_attr("async") and s.get("type") != "module"] if head else []
    perf_rows.append({"page": p.name, "requests": n["count"], "kb": round(n["total_bytes"] / 1024),
                      "by_type": {k: {"n": v[0], "kb": round(v[1] / 1024)} for k, v in sorted(by_type.items(), key=lambda x: -x[1][1])},
                      "images": len(imgs), "images_no_alt": sum(1 for i in imgs if i["alt"] is None or not i["alt"].strip()),
                      "images_lazy": sum(1 for i in imgs if i["loading"] == "lazy"), "images_no_srcset": sum(1 for i in imgs if not i["srcset"]),
                      "oversized_images": [(i["src"], i["natural"], i["rendered"]) for i in oversized][:10],
                      "non_modern_formats": sum(1 for i in imgs if re.search(r"\.(png|jpe?g)(\?|$)", i["src"] or "", re.I)),
                      "render_blocking_css": len(blocking_css), "render_blocking_js": len(blocking_js), "blocking_js": blocking_js[:15],
                      "console_errors": m["console_errors"][:5], "load_event_s": m["http"]["load_event_s"]})
tech = {"doc_headers": headers, "generator": load(pages[0], "meta.json")["generator"], "themes": themes.most_common(),
        "plugins": plugins.most_common(), "third_party_hosts": hosts.most_common(),
        "third_party_scripts": sorted({s for p in pages for s in load(p, "meta.json")["third_party_scripts"]}),
        "big_images_over_150kb": sorted(big_images.items(), key=lambda x: -x[1]), "perf": perf_rows}
(OUT / "tech.json").write_text(json.dumps(tech, indent=2, ensure_ascii=False), encoding="utf-8")

# ---------------- SEO + a11y + content ----------------
seo, titles, descs = [], Counter(), Counter()
axe_agg = defaultdict(lambda: {"impact": None, "help": None, "pages": [], "nodes": 0, "examples": []})
kb = []
for p in pages:
    m = load(p, "meta.json"); titles[m["title"]] += 1; descs[m["meta_description"]] += 1
    seo.append({"page": p.name, "url": m["url"], "lang": m["lang"], "template": m["template"], "title": m["title"], "title_len": len(m["title"] or ""),
                "description": m["meta_description"], "canonical": m["canonical"], "robots": m["robots"], "h1_count": m["h1_count"],
                "h1": [h["text"] for h in m["outline"] if h["level"] == 1],
                "outline": [f"{'  ' * (h['level'] - 1)}h{h['level']} {h['text']}" + ("" if h["visible"] else " (hidden)") for h in m["outline"] if h["region"] == "main"],
                "heading_skips": [f"h{a['level']}->h{b['level']}" for a, b in zip(m["outline"], m["outline"][1:]) if b["level"] > a["level"] + 1],
                "og": bool(m["og"]), "og_image": m["og"].get("og:image"), "twitter": bool(m["twitter"]), "jsonld_types": [j.get("@type") if isinstance(j, dict) else "?" for j in m["jsonld"]],
                "hreflang": m["hreflang"], "words": m["word_count_main"], "forms": m["forms"], "iframes": m["iframes"], "media": m["media"],
                "ctas": [(c["text"], c["href"]) for c in m["ctas"] if c["region"] == "main"],
                "external_main": [(l["text"], l["href"]) for l in m["external_links"] if l["region"] == "main"],
                "internal_main": [(l["text"], l["href"]) for l in m["internal_links"] if l["region"] == "main"],
                "mobile": m["mobile"]})
    a = load(p, "axe.json")
    for v in a.get("violations", []):
        g = axe_agg[v["id"]]; g["impact"] = v["impact"]; g["help"] = v["help"]; g["pages"].append(p.name); g["nodes"] += v["nodes"]
        if len(g["examples"]) < 4: g["examples"] += v["examples"][:2]
    f = load(p, "a11y-keyboard.json")["tab_stops"]
    stops = [s for s in f if s]
    kb.append({"page": p.name, "first_stop": stops[0] if stops else None, "stops": len(stops),
               "no_visible_focus": sum(1 for s in stops if s["outline"].startswith("none") and s["boxShadow"] == "none"),
               "offscreen": sum(1 for s in stops if not s["in_viewport"]), "sequence": [s["text"] or s["tag"] for s in stops][:25]})
for s in seo:
    s["dup_title"] = titles[s["title"]] > 1; s["dup_description"] = s["description"] is not None and descs[s["description"]] > 1
(OUT / "seo.json").write_text(json.dumps(seo, indent=2, ensure_ascii=False), encoding="utf-8")
(OUT / "axe.json").write_text(json.dumps(sorted(({"id": k, **v} for k, v in axe_agg.items()), key=lambda x: -x["nodes"]), indent=2, ensure_ascii=False), encoding="utf-8")
(OUT / "keyboard.json").write_text(json.dumps(kb, indent=2, ensure_ascii=False), encoding="utf-8")
print("analysis written:", [f.name for f in OUT.iterdir()])
