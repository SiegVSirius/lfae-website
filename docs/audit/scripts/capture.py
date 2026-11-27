"""Phase 2 (+ raw data for phases 3/4) - per-page capture.

For every live page in urls.json writes pages/<slug>/:
  content.md, meta.json, desktop.png, mobile.png, rendered.html,
  styles.json (computed-style samples), network.json, axe.json, a11y-keyboard.json,
  mobile-menu-open.png (if a mobile menu toggle exists)
Also writes global/header.md and global/footer.md (from the homepage).

Usage: python scripts/capture.py [slug-filter]     (run from site-audit/)
Never submits forms, never accepts cookies; only clicks the mobile menu toggle.
"""
import json, re, sys, time
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup
from markdownify import markdownify
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36")
UA_MOBILE = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
DELAY = 1.0
HOST = "lifeforall-europe.org"
AXE = ROOT / "node_modules" / "axe-core" / "axe.min.js"
CHROME_SEL = ("header, footer, [data-elementor-type=header], [data-elementor-type=footer], "
              "#masthead, #colophon, .site-header, .site-footer, [role=banner], [role=contentinfo]")

def slug_of(url):
    p = urlsplit(url).path.strip("/")
    return p.replace("/", "--") if p else "home"

# ---------------- in-page JS ----------------
SCROLL_JS = """async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let y = 0;
  while (y < document.body.scrollHeight) { window.scrollTo(0, y); y += 600; await sleep(150); }
  window.scrollTo(0, 0); await sleep(400);
}"""

MARK_HIDDEN_JS = """() => {
  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.hasAttribute('hidden') ||
        (el.getAttribute('aria-hidden') === 'true' && !el.querySelector('img')))
      el.setAttribute('data-audit-hidden', '1');
  }
}"""

META_JS = r"""(chromeSel) => {
  const q = s => document.querySelector(s), qa = s => Array.from(document.querySelectorAll(s));
  const metaC = sel => q(sel)?.getAttribute('content') ?? null;
  const abs = u => { try { return new URL(u, location.href).href } catch { return u } };
  const inChrome = el => !!el.closest(chromeSel);
  const region = el => el.closest('header,[data-elementor-type=header],[role=banner]') ? 'header'
     : el.closest('footer,[data-elementor-type=footer],[role=contentinfo]') ? 'footer'
     : el.closest('nav') ? 'nav' : 'main';
  const visible = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
     return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const og = {}, tw = {};
  qa('meta[property^="og:"]').forEach(m => og[m.getAttribute('property')] = m.content);
  qa('meta[name^="twitter:"]').forEach(m => tw[m.getAttribute('name')] = m.content);
  const jsonld = qa('script[type="application/ld+json"]').map(s => { try { return JSON.parse(s.textContent) } catch { return s.textContent.slice(0, 2000) } });
  const outline = qa('h1,h2,h3,h4,h5,h6').map(h => ({level: +h.tagName[1], text: h.innerText.trim().replace(/\s+/g,' ').slice(0,200), visible: visible(h), region: region(h)}));
  const links = qa('a[href]').map(a => ({href: a.href, text: (a.innerText || a.getAttribute('aria-label') || a.title || a.querySelector('img')?.alt || '').trim().replace(/\s+/g,' ').slice(0,150),
      region: region(a), target: a.target || null, rel: a.rel || null, visible: visible(a)}));
  const btnLike = el => el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' ||
      /(^|\s|-)(btn|button)(\s|$|-|_)/i.test(el.className?.toString() || '') || el.closest('.elementor-button-wrapper,.wp-block-button');
  const ctas = qa('a[href], button').filter(el => btnLike(el) && visible(el)).map(el => ({
      text: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g,' '), href: el.href || null, region: region(el)}));
  const images = qa('img').map(i => ({src: i.currentSrc || i.src, alt: i.getAttribute('alt'), natural: [i.naturalWidth, i.naturalHeight],
      rendered: [Math.round(i.getBoundingClientRect().width), Math.round(i.getBoundingClientRect().height)],
      loading: i.loading || null, srcset: !!i.srcset, region: region(i), visible: visible(i)}));
  const bgImages = [...new Set(qa('*').map(e => getComputedStyle(e).backgroundImage).filter(b => b && b.startsWith('url(')))].map(b => abs(b.slice(4,-1).replace(/["']/g,'')));
  const forms = qa('form').map(f => ({action: f.getAttribute('action'), method: f.method, id: f.id || null, cls: f.className?.toString() || null,
      fields: Array.from(f.querySelectorAll('input,select,textarea')).filter(e => e.type !== 'hidden').map(e => ({
        tag: e.tagName.toLowerCase(), type: e.type || null, name: e.name || null, required: e.required || e.getAttribute('aria-required') === 'true',
        placeholder: e.placeholder || null,
        label: (e.id && q(`label[for="${CSS.escape(e.id)}"]`)?.innerText?.trim()) || e.closest('label')?.innerText?.trim() || e.getAttribute('aria-label') || null})),
      submit: Array.from(f.querySelectorAll('button,[type=submit]')).map(b => (b.innerText || b.value || '').trim())}));
  const iframes = qa('iframe').map(f => ({src: f.src || f.dataset.src || null, title: f.title || null, w: f.width, h: f.height}));
  const media = qa('video,audio').map(m => ({tag: m.tagName.toLowerCase(), src: m.currentSrc || m.src || m.querySelector('source')?.src || null, autoplay: m.autoplay, controls: m.controls}));
  const scripts = qa('script[src]').map(s => s.src);
  const stylesheets = qa('link[rel=stylesheet]').map(l => l.href);
  const mainText = (() => { const c = document.body.cloneNode(true); c.querySelectorAll(chromeSel + ',script,style,noscript,[data-audit-hidden]').forEach(e => e.remove()); return c.innerText; })();
  return {
    url: location.href, title: document.title, lang: document.documentElement.lang || null,
    meta_description: metaC('meta[name=description]'), robots: metaC('meta[name=robots]'),
    canonical: q('link[rel=canonical]')?.href ?? null, generator: metaC('meta[name=generator]'),
    viewport: metaC('meta[name=viewport]'), theme_color: metaC('meta[name=theme-color]'),
    favicon: qa('link[rel~=icon]').map(l => l.href), hreflang: qa('link[rel=alternate][hreflang]').map(l => ({lang: l.hreflang, href: l.href})),
    og, twitter: tw, jsonld, body_classes: document.body.className, outline,
    h1_count: outline.filter(h => h.level === 1).length,
    word_count_main: (mainText.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length,
    word_count_total: (document.body.innerText.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length,
    links, ctas, images, background_images: bgImages, forms, iframes, media, scripts, stylesheets,
    page_height: document.documentElement.scrollHeight,
  };
}"""

STYLES_JS = r"""() => {
  const rgb2hex = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); if (!m) return c;
     if (m[4] !== undefined && +m[4] === 0) return 'transparent';
     const h = [m[1],m[2],m[3]].map(x => (+x).toString(16).padStart(2,'0')).join('');
     return '#' + h + (m[4] !== undefined && +m[4] < 1 ? `/${(+m[4]).toFixed(2)}` : ''); };
  const C = () => ({});
  const inc = (o, k, ctx) => { if (!k) return; o[k] = o[k] || {count: 0, ctx: {}}; o[k].count++; o[k].ctx[ctx] = (o[k].ctx[ctx] || 0) + 1; };
  const out = {text_color: C(), bg_color: C(), border_color: C(), font_family: C(), font_size: C(), font_weight: C(), line_height: C(),
     letter_spacing: C(), radius: C(), shadow: C(), padding: C(), margin: C(), gap: C(), text_transform: C(), transition: C(), position_sticky_fixed: []};
  const ctxOf = el => { const t = el.tagName.toLowerCase();
     if (/^h[1-6]$/.test(t)) return t;
     if (t === 'a') return /(btn|button)/i.test(el.className?.toString()||'') ? 'button-link' : 'link';
     if (t === 'button') return 'button';
     if (['input','select','textarea','label'].includes(t)) return 'form';
     if (el.closest('header,[data-elementor-type=header]')) return 'header:' + t;
     if (el.closest('footer,[data-elementor-type=footer]')) return 'footer:' + t;
     return t; };
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const ctx = ctxOf(el);
    const hasText = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) {
      inc(out.text_color, rgb2hex(cs.color), ctx); inc(out.font_family, cs.fontFamily, ctx); inc(out.font_size, cs.fontSize, ctx);
      inc(out.font_weight, cs.fontWeight, ctx); inc(out.line_height, cs.lineHeight, ctx); inc(out.letter_spacing, cs.letterSpacing, ctx);
      if (cs.textTransform !== 'none') inc(out.text_transform, cs.textTransform, ctx);
    }
    const bg = rgb2hex(cs.backgroundColor); if (bg !== 'transparent') inc(out.bg_color, bg, ctx);
    if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') inc(out.border_color, rgb2hex(cs.borderTopColor) + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle, ctx);
    if (cs.borderRadius !== '0px') inc(out.radius, cs.borderRadius, ctx);
    if (cs.boxShadow !== 'none') inc(out.shadow, cs.boxShadow, ctx);
    if (cs.padding !== '0px') inc(out.padding, cs.padding, ctx);
    if (cs.margin !== '0px') inc(out.margin, cs.margin, ctx);
    if (cs.gap && cs.gap !== 'normal' && cs.gap !== '0px') inc(out.gap, cs.gap, ctx);
    if (cs.transition && !/^all 0s ease 0s$/.test(cs.transition) && cs.transitionDuration !== '0s') inc(out.transition, cs.transition, ctx);
    if (cs.position === 'sticky' || cs.position === 'fixed')
      out.position_sticky_fixed.push({tag: el.tagName.toLowerCase(), id: el.id, cls: (el.className?.toString()||'').slice(0,120), position: cs.position, top: cs.top, z: cs.zIndex, h: Math.round(r.height)});
  }
  // CSS custom properties on :root and media query breakpoints
  const vars = {}, media = {}, fontFaces = [], cssErrors = [], keyframes = [];
  const rootCs = getComputedStyle(document.documentElement);
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules } catch (e) { cssErrors.push(sheet.href); continue; }
    const walk = rs => { for (const r of rs) {
      if (r.media && r.conditionText !== undefined) { media[r.conditionText] = (media[r.conditionText] || 0) + 1; walk(r.cssRules); }
      else if (r instanceof CSSFontFaceRule) fontFaces.push({family: r.style.getPropertyValue('font-family'), weight: r.style.getPropertyValue('font-weight'), src: r.style.getPropertyValue('src').slice(0, 200), sheet: sheet.href});
      else if (r instanceof CSSKeyframesRule) keyframes.push(r.name);
      else if (r.selectorText && /(^|,)\s*(:root|html|body|\.elementor-kit-\d+)\s*(,|$)/.test(r.selectorText))
        for (const p of r.style) if (p.startsWith('--')) vars[p] = r.style.getPropertyValue(p).trim();
    } };
    walk(rules);
  }
  const loadedFonts = Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight} ${f.style}`);
  return {...out, css_vars: vars, media_queries: media, font_faces: fontFaces, loaded_fonts: [...new Set(loadedFonts)],
          keyframes: [...new Set(keyframes)], cross_origin_sheets: cssErrors};
}"""

HOVER_PROBE_JS = r"""(i) => {
  const els = Array.from(document.querySelectorAll('a[href],button')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const e = els[i]; if (!e) return null;
  const cs = getComputedStyle(e);
  return {text: (e.innerText||'').trim().slice(0,60), cls: (e.className?.toString()||'').slice(0,100), color: cs.color, bg: cs.backgroundColor,
          border: cs.borderColor, deco: cs.textDecorationLine, transform: cs.transform, shadow: cs.boxShadow, opacity: cs.opacity, cursor: cs.cursor};
}"""

FOCUS_JS = r"""() => { const e = document.activeElement; if (!e || e === document.body) return null;
  const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
  return {tag: e.tagName.toLowerCase(), text: (e.innerText || e.getAttribute('aria-label') || e.value || '').trim().slice(0,60),
    href: e.href || null, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, boxShadow: cs.boxShadow,
    in_viewport: r.top >= 0 && r.bottom <= innerHeight && r.width > 0}; }"""

MENU_TOGGLE_SELECTORS = [
    ".elementor-menu-toggle", "button.menu-toggle", ".menu-toggle", "[aria-label*='menu' i]", "[aria-controls*='menu' i]",
    ".hamburger", ".navbar-toggler", ".mobile-menu-toggle", ".ast-mobile-menu-trigger-minimal", ".menu-trigger", ".e-n-menu-toggle",
]

def html_to_md(html, base_url, keep_hidden=False):
    soup = BeautifulSoup(html, "lxml")
    for t in soup.select("script, style, noscript, svg, template, link, meta" + ("" if keep_hidden else ", [data-audit-hidden]")):
        t.decompose()
    for img in soup.find_all("img"):
        src = img.get("src") or img.get("data-src") or ""
        if src.startswith("data:"):
            img.decompose()
    md = markdownify(str(soup), heading_style="ATX", bullets="-", strip=["span", "div"])
    md = re.sub(r"[ \t]+\n", "\n", md)
    md = re.sub(r"\n{3,}", "\n\n", md)
    return md.strip() + "\n"

def classify(slug, meta):
    s = slug.lower()
    if s == "es": s = "home"
    s = s.removeprefix("es--")
    if s == "home": return "home"
    if s.startswith("author"): return "author-archive"
    if s in ("privacy-policy", "terms-of-service") or "cookie" in s or "legal" in s: return "legal"
    if "gallery" in s: return "gallery"
    if "contact" in s or (meta["forms"] and meta["word_count_main"] < 200): return "contact"
    if "event" in s: return "events-listing"
    if "resource" in s: return "resource-library"
    if "about" in s: return "about"
    return "landing / program page"

def capture_page(browser, url, network_ctx_logs):
    slug = slug_of(url)
    d = ROOT / "pages" / slug
    d.mkdir(parents=True, exist_ok=True)
    result = {"slug": slug, "url": url}

    # ---------- desktop ----------
    ctx = browser.new_context(user_agent=UA, viewport={"width": 1440, "height": 900}, locale="en-GB")
    page = ctx.new_page()
    net, console = [], []
    def on_finished(req):
        try:
            resp = req.response(); sizes = req.sizes()
            net.append({"url": req.url, "type": req.resource_type, "status": resp.status if resp else None,
                        "bytes": sizes.get("responseBodySize", 0) + sizes.get("responseHeadersSize", 0),
                        "body_bytes": sizes.get("responseBodySize", 0),
                        "content_type": resp.headers.get("content-type") if resp else None,
                        "cache_control": resp.headers.get("cache-control") if resp else None,
                        "encoding": resp.headers.get("content-encoding") if resp else None,
                        "timing_ms": round(req.timing.get("responseEnd", -1), 1)})
        except Exception as e:
            net.append({"url": req.url, "type": req.resource_type, "error": str(e)[:120]})
    page.on("requestfinished", on_finished)
    page.on("requestfailed", lambda req: net.append({"url": req.url, "type": req.resource_type, "failed": req.failure}))
    page.on("console", lambda m: console.append({"type": m.type, "text": m.text[:300]}) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: console.append({"type": "pageerror", "text": str(e)[:300]}))
    t0 = time.time()
    resp = page.goto(url, wait_until="load", timeout=60000)
    load_s = round(time.time() - t0, 2)
    try: page.wait_for_load_state("networkidle", timeout=20000)
    except Exception: pass
    doc_headers = resp.headers if resp else {}
    page.evaluate(SCROLL_JS)
    page.wait_for_timeout(800)
    # popups / cookie banners present on first visit (documented, never accepted)
    overlays = page.evaluate(r"""() => Array.from(document.querySelectorAll('body *')).filter(e => {
        const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
        return (cs.position === 'fixed' || cs.position === 'sticky') && r.width > 200 && r.height > 40 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0;
      }).map(e => ({tag: e.tagName.toLowerCase(), id: e.id, cls: (e.className?.toString()||'').slice(0,150), text: (e.innerText||'').trim().slice(0,200),
                   rect: (r => [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)])(e.getBoundingClientRect())}))""")
    page.screenshot(path=str(d / "desktop.png"), full_page=True)
    styles = page.evaluate(STYLES_JS)
    # hover probes on first 25 visible links/buttons
    hovers = []
    for i in range(25):
        before = page.evaluate(HOVER_PROBE_JS, i)
        if not before: break
        try:
            loc = page.locator("a[href]:visible, button:visible").nth(i)
            loc.hover(timeout=2000); page.wait_for_timeout(350)
            after = page.evaluate(HOVER_PROBE_JS, i)
            changed = {k: [before[k], after[k]] for k in before if k not in ("text", "cls") and before[k] != after[k]}
            hovers.append({"text": before["text"], "cls": before["cls"], "changes": changed})
        except Exception as e:
            hovers.append({"text": before["text"], "error": str(e).splitlines()[0][:100]})
    page.mouse.move(0, 0)
    styles["hover_probes"] = hovers
    styles["overlays_on_load"] = overlays
    # axe
    axe = None
    try:
        page.add_script_tag(path=str(AXE))
        axe = page.evaluate("""async () => { const r = await axe.run(document, {resultTypes: ['violations','incomplete']});
          const slim = v => v.map(x => ({id: x.id, impact: x.impact, help: x.help, helpUrl: x.helpUrl, tags: x.tags,
             nodes: x.nodes.length, examples: x.nodes.slice(0,8).map(n => ({target: n.target.join(' '), html: n.html.slice(0,250), summary: (n.failureSummary||'').slice(0,300)}))}));
          return {violations: slim(r.violations), incomplete: slim(r.incomplete), passes: r.passes.length}; }""")
    except Exception as e:
        axe = {"error": str(e)[:300]}
    # keyboard navigation: first 25 tab stops
    page.evaluate("window.scrollTo(0,0)")
    page.locator("body").click(position={"x": 1, "y": 1}, force=True, no_wait_after=True, trial=True)
    focus = []
    for _ in range(25):
        page.keyboard.press("Tab"); page.wait_for_timeout(80)
        focus.append(page.evaluate(FOCUS_JS))
    # meta + content (mark hidden first; screenshots already taken)
    page.evaluate(MARK_HIDDEN_JS)
    meta = page.evaluate(META_JS, CHROME_SEL)
    full_html = page.content()
    main_html = page.evaluate("""(sel) => { const c = document.body.cloneNode(true); c.querySelectorAll(sel).forEach(e => e.remove()); return c.innerHTML; }""", CHROME_SEL)
    chrome_parts = page.evaluate("""(sel) => Array.from(document.querySelectorAll(sel)).filter(e => !e.parentElement.closest(sel)).map(e => ({kind: e.matches('footer,[data-elementor-type=footer],#colophon,.site-footer,[role=contentinfo]') ? 'footer' : 'header', html: e.outerHTML}))""", CHROME_SEL)
    ctx.close()

    # ---------- mobile ----------
    mctx = browser.new_context(user_agent=UA_MOBILE, viewport={"width": 390, "height": 844}, device_scale_factor=2,
                               is_mobile=True, has_touch=True, locale="en-GB")
    mp = mctx.new_page()
    time.sleep(DELAY)
    mp.goto(url, wait_until="load", timeout=60000)
    try: mp.wait_for_load_state("networkidle", timeout=20000)
    except Exception: pass
    mp.evaluate(SCROLL_JS); mp.wait_for_timeout(800)
    mp.screenshot(path=str(d / "mobile.png"), full_page=True)
    horiz_overflow = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    small_tap_targets = mp.evaluate("""() => Array.from(document.querySelectorAll('a[href],button,input,select')).filter(e => {
        const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24); }).length""")
    mobile_menu = {"toggle_found": False}
    for sel in MENU_TOGGLE_SELECTORS:
        loc = mp.locator(sel).filter(visible=True)
        if loc.count():
            el = loc.first
            mobile_menu = {"toggle_found": True, "selector": sel,
                           "toggle_html": el.evaluate("e => e.outerHTML.slice(0,300)"),
                           "aria_expanded_before": el.get_attribute("aria-expanded")}
            try:
                mp.evaluate("window.scrollTo(0,0)")
                el.click(timeout=3000); mp.wait_for_timeout(900)
                mobile_menu["aria_expanded_after"] = el.get_attribute("aria-expanded")
                mp.screenshot(path=str(d / "mobile-menu-open.png"))
                mobile_menu["visible_menu_links"] = mp.evaluate("""() => Array.from(document.querySelectorAll('nav a, [class*=menu] a, [class*=dropdown] a'))
                   .filter(a => { const r = a.getBoundingClientRect(); return r.width>0 && r.height>0 && r.top < innerHeight; })
                   .map(a => a.innerText.trim()).filter(Boolean)""")
            except Exception as e:
                mobile_menu["click_error"] = str(e).splitlines()[0][:200]
            break
    mctx.close()

    # ---------- write ----------
    meta["template"] = classify(slug, meta)
    meta["http"] = {"status": resp.status if resp else None, "headers": doc_headers, "load_event_s": load_s}
    meta["mobile"] = {"horizontal_overflow_px": horiz_overflow, "small_tap_targets": small_tap_targets, "menu": mobile_menu}
    meta["console_errors"] = console
    internal = [l for l in meta["links"] if (urlsplit(l["href"]).hostname or "").removeprefix("www.") == HOST]
    meta["internal_links"] = internal
    meta["external_links"] = [l for l in meta["links"] if urlsplit(l["href"]).scheme in ("http", "https") and l not in internal]
    meta["other_links"] = [l for l in meta["links"] if urlsplit(l["href"]).scheme not in ("http", "https")]
    del meta["links"]
    hosts = Counter((urlsplit(s).hostname or "") for s in meta["scripts"])
    meta["third_party_scripts"] = sorted(h for h in hosts if h and not h.endswith(HOST))

    (d / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    (d / "template").write_text(meta["template"] + "\n", encoding="utf-8")
    (d / "rendered.html").write_text(full_html, encoding="utf-8")
    (d / "styles.json").write_text(json.dumps(styles, indent=2, ensure_ascii=False), encoding="utf-8")
    (d / "network.json").write_text(json.dumps({"requests": net, "count": len(net),
        "total_bytes": sum(n.get("bytes", 0) for n in net), "doc_headers": doc_headers}, indent=2), encoding="utf-8")
    (d / "axe.json").write_text(json.dumps(axe, indent=2, ensure_ascii=False), encoding="utf-8")
    (d / "a11y-keyboard.json").write_text(json.dumps({"tab_stops": focus}, indent=2, ensure_ascii=False), encoding="utf-8")

    body_md = html_to_md(main_html, url)
    header = [f"# {meta['title']}", "",
              f"- URL: {url}", f"- Template: {meta['template']}", f"- Words (main content): {meta['word_count_main']}",
              f"- Meta description: {meta['meta_description'] or '(none)'}", "",
              "> Main content only. Global header/footer are in `global/header.md` and `global/footer.md`.", "", "---", ""]
    cta_lines = ["", "---", "", "## CTAs on this page (buttons)", ""]
    seen = set()
    for c in meta["ctas"]:
        key = (c["text"], c["href"])
        if key in seen or not c["text"]: continue
        seen.add(key)
        cta_lines.append(f"- **{c['text']}** → {c['href'] or '(button, no link)'}  _({c['region']})_")
    if len(cta_lines) == 5: cta_lines.append("_(none detected)_")
    (d / "content.md").write_text("\n".join(header) + body_md + "\n".join(cta_lines) + "\n", encoding="utf-8")
    result.update(template=meta["template"], words=meta["word_count_main"], requests=len(net), chrome=chrome_parts)
    return result

def main():
    data = json.loads((ROOT / "urls.json").read_text(encoding="utf-8"))
    urls = [p["url"] for p in data["pages"] if p["status"] == 200]
    flt = sys.argv[1] if len(sys.argv) > 1 else None
    (ROOT / "global").mkdir(exist_ok=True)
    summary = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for url in urls:
            if flt and flt not in slug_of(url): continue
            try:
                r = capture_page(browser, url, None)
                if r["slug"] == "home":
                    for kind in ("header", "footer"):
                        parts = [c["html"] for c in r["chrome"] if c["kind"] == kind]
                        (ROOT / "global" / f"{kind}.md").write_text(f"# Global {kind} (from homepage)\n\n" + "_Includes items hidden until interaction (dropdowns, off-canvas/mobile menus, language switcher)._\n\n" + "\n\n---\n\n".join(html_to_md(p, url, keep_hidden=True) for p in parts), encoding="utf-8")
                        (ROOT / "global" / f"{kind}.html").write_text("\n".join(parts), encoding="utf-8")
                r.pop("chrome", None)
                print(f"OK  {r['slug']:<20} {r['template']:<22} words={r['words']:<5} req={r['requests']}", flush=True)
            except Exception as e:
                r = {"url": url, "error": str(e).splitlines()[0][:300]}
                print("ERR", url, r["error"], flush=True)
            summary.append(r)
            time.sleep(DELAY)
        browser.close()
    (ROOT / "pages" / "_index.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

if __name__ == "__main__":
    main()
