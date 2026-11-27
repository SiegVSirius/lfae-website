"""Download key brand assets (logos, favicon, UI icons, partner logos, flags) into assets/ + assets/manifest.json.
Fonts are only listed (licensing) - see design-system.md.  Usage: python scripts/download_assets.py
"""
import json, re, sys, time
from pathlib import Path
from urllib.parse import urlsplit
import requests

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
sys.stdout.reconfigure(encoding="utf-8")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
U = "https://lifeforall-europe.org/wp-content/uploads/"

ASSETS = {
    "logo": [U + "2025/04/Icono-LFAE.png", U + "2026/04/lfae-shadows-logo.png", U + "2025/05/LFAE-Logo-Blue.png",
             U + "2025/04/Corona-LFAE-Blanco-1.png"],
    "home-activity-icons": [U + "2026/04/events-home-button.png", U + "2026/04/immersion-home-button.png",
                            U + "2026/04/photo-gallery-home-button.png", U + "2026/04/offerings-home-button.png",
                            U + "2026/04/resources-home-button.png"],
    "nav-icons": [U + "2025/04/galeria-de-imagenes.png", U + "2025/07/Resources-Icon.png"],
    "social-icons": [U + "2025/04/youtube.png", U + "2025/04/spotify.png", U + "2025/04/instagram.png",
                     U + "2025/07/logotipo-de-instagram.png", U + "2025/07/juego.png", U + "2025/07/logotipo-de-spotify.png"],
    "partners": [U + "2025/04/Editora-Arvore-da-Vida-Logo.png", U + "2025/04/Logo-IVPT.png"],
    "payment-logos": [U + "2025/05/Stripe-Logo.png", U + "2025/05/MBWay-Logo.png", U + "2025/05/SEPA-Logo.png"],
    "flags": [U + "2025/04/reino-unido.png", U + "2025/04/espana.png", U + "2025/04/portugal-1.png"],
    "hero-images": [U + "2026/04/coe_main_image.jpeg", U + "2026/04/brother_preaching_in_youth_conference_gradient_01.png",
                    U + "2026/04/sisters_hugging_in_conference_gradient.png", U + "2026/04/coe_above_drone_photo.jpg"],
    "event-badges": [U + "2025/04/Europe-Icon-Banner.png", U + "2025/04/Espana-Rojo.png", U + "2025/04/Italia-Verde.png"],
}
# favicons from captured meta
home_meta = json.loads((ROOT / "pages" / "home" / "meta.json").read_text(encoding="utf-8"))
ASSETS["favicon"] = sorted(set(home_meta.get("favicon", [])))

s = requests.Session(); s.headers["User-Agent"] = UA
manifest = []
for group, urls in ASSETS.items():
    d = OUT / group; d.mkdir(parents=True, exist_ok=True)
    for u in urls:
        name = Path(urlsplit(u).path).name
        rec = {"group": group, "url": u, "file": f"assets/{group}/{name}"}
        try:
            r = s.get(u, timeout=30)
            rec["status"] = r.status_code
            if r.ok:
                (d / name).write_bytes(r.content); rec["bytes"] = len(r.content); rec["content_type"] = r.headers.get("content-type")
            else:
                rec.pop("file")
        except Exception as e:
            rec["error"] = str(e)[:150]
        manifest.append(rec); print(group, name, rec.get("status"), rec.get("bytes"))
        time.sleep(0.6)
fonts = json.loads((ROOT / "analysis" / "design.json").read_text(encoding="utf-8"))["font_faces"]
(OUT / "manifest.json").write_text(json.dumps({"assets": manifest, "fonts_not_downloaded": [f for f in fonts if not f["src"].startswith("url(\"data:")]}, indent=2, ensure_ascii=False), encoding="utf-8")
