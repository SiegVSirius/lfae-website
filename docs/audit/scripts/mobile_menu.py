"""Open the mobile hamburger (Elementor icon widget .elementor-element-bba482a) at 390px and document the menu.
Writes global/mobile-menu-open.png and global/mobile-menu.json.  Usage: python scripts/mobile_menu.py
"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(user_agent=UA, viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    p = ctx.new_page()
    p.goto("https://lifeforall-europe.org/", wait_until="load", timeout=60000)
    p.wait_for_timeout(2500)
    icon = p.locator(".elementor-element-bba482a").filter(visible=True).first
    info = {"toggle_html": icon.evaluate("e => e.outerHTML.slice(0, 600)"),
            "toggle_is_button_or_link": icon.evaluate("e => !!e.querySelector('a[href],button,[role=button]')"),
            "toggle_aria_label": icon.evaluate("e => (e.querySelector('a,button,[role=button]')||e).getAttribute('aria-label')")}
    before = set(p.evaluate("() => Array.from(document.querySelectorAll('a[href]')).filter(a => {const r=a.getBoundingClientRect(); return r.width>0&&r.height>0&&r.top<innerHeight&&r.top>=0}).map(a=>a.href)"))
    icon.click(); p.wait_for_timeout(1500)
    p.screenshot(path=str(ROOT / "global" / "mobile-menu-open.png"))
    info["after_click_visible_links"] = p.evaluate("""() => Array.from(document.querySelectorAll('a[href]')).filter(a => {const r=a.getBoundingClientRect(); const cs=getComputedStyle(a);
        return r.width>0&&r.height>0&&r.top<innerHeight&&r.top>=0&&cs.visibility!=='hidden'}).map(a=>({text:(a.innerText||a.getAttribute('aria-label')||'').trim(),href:a.href}))""")
    info["popup"] = p.evaluate("""() => { const m = document.querySelector('.elementor-popup-modal, .dialog-widget, [class*=off-canvas], .e-off-canvas');
        return m ? {cls: m.className.slice(0,150), role: m.getAttribute('role'), aria_modal: m.getAttribute('aria-modal'), visible: getComputedStyle(m).display !== 'none'} : null; }""")
    # Escape closes?
    p.keyboard.press("Escape"); p.wait_for_timeout(800)
    info["closes_on_escape"] = p.evaluate("""() => { const m = document.querySelector('.elementor-popup-modal, .dialog-widget, [class*=off-canvas], .e-off-canvas'); return m ? getComputedStyle(m).display === 'none' : null; }""")
    (ROOT / "global" / "mobile-menu.json").write_text(json.dumps(info, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(info, indent=1, ensure_ascii=False)[:2500])
    b.close()
