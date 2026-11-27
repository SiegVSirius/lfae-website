# site-audit — lifeforall-europe.org

Full audit of https://lifeforall-europe.org/ (captured **2026-11-27**) to prepare a from-scratch rebuild.
**Start with [`REBUILD-BRIEF.md`](REBUILD-BRIEF.md)** — it is self-contained.

## Documents
| File | What it is |
|---|---|
| `REBUILD-BRIEF.md` | **Main deliverable**: summary, keep/fix/drop, new sitemap & nav, templates/components, design tokens, tech stack, 301 map, functionality checklist, open questions |
| `content-ux.md` | Purpose, audiences, IA, user journeys, content quality, full page inventory with keep/merge/rewrite/remove |
| `technical.md` | Tech stack, Lighthouse + Core Web Vitals, page weight, axe accessibility, SEO issues, security/GDPR notes |
| `design-system.md` | Colors, typography, spacing/radii/shadows/breakpoints, component inventory, icons/imagery, interactions |
| `sitemap-tree.md` | Visual hierarchy of all live pages |
| `urls.json` | Discovery result: every URL with status, redirects, in-sitemap flag, inlinks; broken links, orphans, external/mailto/tel links, robots & sitemap report |
| `discovery-log.txt` | Raw crawl log |

## Folders
| Folder | Contents |
|---|---|
| `pages/<slug>/` | One folder per URL (24: EN + `es--*` Spanish). Slug = URL path with `/` → `--` (`home` = `/`, `es` = `/es/`). Each has: `content.md` (main content as Markdown + CTA list), `meta.json` (title, description, canonical, OG/Twitter, JSON-LD, lang, H1–H6 outline, word counts, internal/external links, CTAs, images with alt/dimensions, forms, iframes, media, scripts, HTTP headers, mobile checks, console errors), `template` (page-type classification), `desktop.png` (1440px full page), `mobile.png` (390px full page, 2×), `rendered.html` (post-JS DOM), `styles.json` (computed-style samples + hover probes), `network.json` (every request with size/type/cache), `axe.json` (axe-core violations), `a11y-keyboard.json` (first 25 Tab stops). `pages/_index.json` summarizes. `pages/photo-gallery/` also has `gallery-albums.json` + `album-N.png` (JS-loaded albums). |
| `global/` | Site-wide header/footer as Markdown + HTML (incl. hidden dropdown items), `mobile-menu.json` + `mobile-menu-open.png`, `language-switcher.json` |
| `analysis/` | Cross-page aggregates: `design.json`, `tech.json`, `seo.json`, `axe.json`, `keyboard.json` |
| `lighthouse/` | Lighthouse 13.6 JSON + HTML reports (mobile for 10 pages, desktop for 3) and `summary.json` |
| `assets/` | Downloaded brand assets (logos, favicon, icons, partner & payment logos, flags, key hero images, event badges) + `manifest.json` (source URLs; font files listed but **not** downloaded — licensing) |
| `scripts/` | Re-runnable pipeline (see below) |
| `.venv/`, `node_modules/`, `tools/node/` | Local Python venv, npm packages (lighthouse, axe-core) and portable Node.js — tooling only, safe to delete and recreate |

## Re-running the audit
From `site-audit/` (Windows PowerShell; Python 3.12, no global Node needed):

```powershell
python -m venv .venv; .venv\Scripts\python.exe -m pip install playwright beautifulsoup4 lxml markdownify requests; .venv\Scripts\python.exe -m playwright install chromium
```
```powershell
$env:PATH = "$PWD\tools\node;$env:PATH"; npm install   # lighthouse + axe-core from package.json (portable Node in tools\node)
```
| Step | Command | Output |
|---|---|---|
| 1 Discovery | `.venv\Scripts\python.exe scripts\discover.py` | `urls.json`, `sitemap-tree.md`, `discovery-log.txt` |
| 2 Capture | `.venv\Scripts\python.exe scripts\capture.py [slug-filter]` | `pages/*`, `global/header|footer.*` |
| 2b JS-only content | `.venv\Scripts\python.exe scripts\interactions.py` and `scripts\mobile_menu.py` | gallery albums, language switcher, mobile menu |
| 3 Aggregate | `.venv\Scripts\python.exe scripts\analyze.py` | `analysis/*.json` |
| 3b Assets | `.venv\Scripts\python.exe scripts\download_assets.py` | `assets/` |
| 4 Lighthouse | `.venv\Scripts\python.exe scripts\run_lighthouse.py` | `lighthouse/*` |

Notes: the crawler is throttled (~1 req/s), uses a desktop Chrome user agent, respects robots.txt (allows all), stays on the domain, follows `hreflang` alternates (that's how the `/es/` pages are found — they are not linked or in the sitemap) and never submits forms or accepts cookies. `run_lighthouse.py` launches Playwright's Chromium with a debugging port because Node could not spawn the browser directly on this machine (`spawn UNKNOWN`). The markdown files are the human-readable layer; numbers in them come from the JSON files.
