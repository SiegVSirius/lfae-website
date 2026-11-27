"""Capture JS-driven content the static capture can't see:
 - Photo Gallery: click each album card, record what renders in #gallery-container (images/links) + screenshot
 - Language switcher: open it, record the language options and their hrefs
 - Churches: the +/- controls (map zoom) — just records presence
Writes pages/photo-gallery/gallery-albums.json, pages/photo-gallery/album-<n>.png, global/language-switcher.json
Usage: python scripts/interactions.py   (run from site-audit/)
"""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36")
sys.stdout.reconfigure(encoding="utf-8")

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(user_agent=UA, viewport={"width": 1440, "height": 900}, locale="en-GB")
    page = ctx.new_page()

    # ---- gallery ----
    page.goto("https://lifeforall-europe.org/photo-gallery/", wait_until="load", timeout=60000)
    try: page.wait_for_load_state("networkidle", timeout=20000)
    except Exception: pass
    cards = page.locator("a[href$='#gallery-container']")
    n = cards.count()
    albums = []
    for i in range(n):
        card = cards.nth(i)
        label = card.evaluate("""e => { const c = e.closest('[style*=background], .e-con, .elementor-element');
            const bg = getComputedStyle(e).backgroundImage !== 'none' ? getComputedStyle(e).backgroundImage : (c ? getComputedStyle(c).backgroundImage : '');
            return {bg, aria: e.getAttribute('aria-label'), onclick: e.getAttribute('onclick'), data: Object.assign({}, e.dataset), html: e.outerHTML.slice(0, 400)}; }""")
        card.scroll_into_view_if_needed(); card.click(); page.wait_for_timeout(2500)
        content = page.evaluate("""() => { const g = document.querySelector('#gallery-container') || document.body;
            const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
            return {exists: !!document.querySelector('#gallery-container'),
              text: (g.innerText || '').trim().slice(0, 1500),
              images: Array.from(g.querySelectorAll('img')).filter(vis).map(i => ({src: i.currentSrc || i.src, alt: i.alt, natural: [i.naturalWidth, i.naturalHeight]})).slice(0, 200),
              links: Array.from(g.querySelectorAll('a[href]')).filter(vis).map(a => ({text: a.innerText.trim().slice(0, 100), href: a.href})).slice(0, 100),
              iframes: Array.from(g.querySelectorAll('iframe')).map(f => f.src)}; }""")
        page.screenshot(path=str(ROOT / "pages" / "photo-gallery" / f"album-{i + 1}.png"), full_page=True)
        albums.append({"index": i + 1, "card": label, "rendered": {**content, "image_count": len(content["images"])}})
        print("album", i + 1, "images", len(content["images"]), "links", len(content["links"]), "text", content["text"][:80].replace("\n", " | "))
        time.sleep(1)
    (ROOT / "pages" / "photo-gallery" / "gallery-albums.json").write_text(json.dumps(albums, indent=2, ensure_ascii=False), encoding="utf-8")

    # ---- language switcher ----
    time.sleep(1)
    page.goto("https://lifeforall-europe.org/", wait_until="load", timeout=60000)
    page.wait_for_timeout(2000)
    sw = page.evaluate("""() => Array.from(document.querySelectorAll('[class*=trp] a, [class*=trp-language] *[href], [data-trp-language], [class*=language] a')).map(a => ({
        text: (a.innerText || a.getAttribute('title') || '').trim(), href: a.getAttribute('href'), lang: a.getAttribute('data-trp-language') || a.getAttribute('hreflang') || a.lang || null,
        cls: (a.className?.toString() || '').slice(0, 120)}))""")
    opener = page.locator("[class*=trp-language-switcher], [class*=trp-ls]").filter(visible=True)
    if opener.count():
        try:
            opener.first.click(timeout=3000); page.wait_for_timeout(800)
            page.screenshot(path=str(ROOT / "global" / "language-switcher-open.png"), clip={"x": 900, "y": 0, "width": 540, "height": 300})
        except Exception as e:
            print("switcher click failed", str(e)[:120])
    (ROOT / "global" / "language-switcher.json").write_text(json.dumps(sw, indent=2, ensure_ascii=False), encoding="utf-8")
    print("switcher", json.dumps(sw, ensure_ascii=False)[:1500])
    b.close()
