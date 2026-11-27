# Technical, SEO, performance & accessibility audit

_Data sources: `urls.json`, `pages/*/meta.json|network.json|axe.json|a11y-keyboard.json`, `analysis/*.json`, `lighthouse/*.json|html` (Lighthouse 13.6, Chromium 1255). Captured 2026-11-27._

---

## 1. Tech stack

| Layer | Detected | Evidence |
|---|---|---|
| CMS | **WordPress 6.8.13** | `<meta name="generator">`, `wp-sitemap*.xml`, `/wp-content/` |
| Theme | **Hello Elementor** | `/wp-content/themes/hello-elementor/` |
| Page builder | **Elementor + Elementor Pro** (nested mega menu, popups, sticky, motion effects, Swiper carousel, video widget) | 678 asset requests from these plugins across pages |
| Multilingual | **TranslatePress Multilingual 3.3.8** — EN (default, `en-GB`) + ES (`/es/`, `es-ES`) | hreflang tags, `trp-*` assets |
| Server / hosting | **Hostinger** (`platform: hostinger`, `panel: hpanel`), **hcdn** edge CDN, PHP 8.2, HTTP/3, Brotli | response headers |
| Page cache | `x-hcdn-cache-status: DYNAMIC` — HTML **not** cached at the edge; TTFB 480–740 ms | headers + Lighthouse |
| JS libraries | jQuery 3.7.1 + jQuery Migrate (render-blocking), Swiper, Leaflet 1.9.4 (unpkg), basicLightbox 5 (jsDelivr) | network |
| Maps | Leaflet + OpenStreetMap tiles + GeoJSON from `raw.githubusercontent.com/johan/world.geo.json` (Churches); **Google Maps embed** (CEAPE) | network |
| Fonts | Self-hosted `.woff` (Helixa, Portico, Zuumerough-demo); Google Fonts only via Maps embed | network |
| Analytics / tag manager / pixels | **None detected** (no GA, GTM, Meta pixel, Hotjar…) | network on all pages |
| Chat widgets | None | — |
| Forms | **No on-site forms.** Registrations via Google Forms (9 links), contact via `mailto:` and a Gmail-compose URL | `meta.json.forms` empty on all pages |
| Donations | Stripe Payment Link (`donate.stripe.com`), MB WAY phone number, SEPA IBAN (text) | Offers page |
| Media hosting | Self-hosted MP4 background videos (1–15 MB); photo albums + resources on **Google Drive** (lh3.googleusercontent.com thumbnails) | network |
| Social | Instagram, YouTube (`@lifeforall-europe`), Spotify podcast | links |
| Cookies | No `Set-Cookie` on HTML; no consent banner | headers |

---

## 2. Lighthouse (lab, simulated throttling)

Mobile = default Moto G Power / slow 4G profile; desktop = 10 Mbps, no CPU throttle. Full reports: `lighthouse/<slug>-<mobile|desktop>.html`.

| Page (template) | Form | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | Weight |
|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | 95 | 93 | 96 | 85 | 2.7 s | 0 | 10 ms | 1.1 MB |
| Home (ES) | mobile | 94 | 93 | 96 | 85 | 2.9 s | 0 | 0 ms | 1.0 MB |
| About Us (about) | mobile | 95 | 90 | 100 | 92 | 2.6 s | 0 | 0 ms | 0.6 MB |
| Events (listing) | mobile | 88 | 93 | 100 | 92 | 3.7 s | 0 | 30 ms | 1.9 MB |
| Churches (locator) | mobile | **80** | 96 | 96 | 92 | **5.0 s** | 0 | 20 ms | 0.6 MB |
| CEAPE (program landing) | mobile | **73** | 94 | 100 | 92 | 2.6 s | 0 | **790 ms** | **12.8 MB** |
| Offers (donate) | mobile | 89 | 93 | 100 | 92 | 3.6 s | 0 | 10 ms | **17.9 MB** |
| Resources (library) | mobile | 89 | 94 | 100 | 92 | 3.6 s | 0 | 10 ms | 1.9 MB |
| Photo Gallery | mobile | 94 | 93 | 100 | 92 | 2.8 s | 0 | 0 ms | 1.5 MB |
| Privacy Policy (legal) | mobile | 93 | **81** | 100 | 92 | 2.9 s | 0 | 0 ms | 0.5 MB |
| Home | desktop | 100 | 96 | 96 | 85 | 0.7 s | 0.001 | 0 | 1.2 MB |
| Events | desktop | 99 | 93 | 100 | 92 | 0.8 s | 0 | 0 | 2.1 MB |
| Photo Gallery | desktop | 93 | 96 | 100 | 92 | 1.6 s | 0 | 0 | 1.6 MB |

**Core Web Vitals (lab):** CLS is excellent everywhere. LCP is "needs improvement" (2.5–4 s) on most mobile pages and **poor (5.0 s) on Churches** (map + GeoJSON chain). TBT is fine except **CEAPE (790 ms)** — Google Maps embed + video. No field (CrUX) data — traffic is too low to appear in CrUX.

> Lab scores look decent because pages are short and lightly scripted; the real-world cost is the **auto-loaded video** (Offers 15 MB, CEAPE 11.7 MB) which Lighthouse caps/underweights. On a metered mobile connection those pages are expensive.

**Lighthouse issues on every page (13/13 runs):**
- Render-blocking requests (20–29 CSS files + jQuery in `<head>` per page)
- No meta description (SEO 85–92)
- Images without explicit width/height
- Links without discernible names (icon-only links)
- Inefficient cache lifetimes (~219 KiB savings — static assets short TTL)
- `font-display` missing (~80 ms)
- Improve image delivery (~78 KiB/page; PNGs served where WebP/AVIF would do)
- LCP image not discoverable from HTML (lazy/JS-injected, 10/13)
- Server response time 480–740 ms (dynamic HTML, no page cache)

---

## 3. Page weight & requests (desktop capture, uncached)

| Page | Requests | Transfer | Biggest contributor |
|---|---|---|---|
| Offers (EN/ES) | 79–81 | **15.8–16.1 MB** | `Offers-Banner-Video.mp4` ≈ 15 MB |
| CEAPE (EN/ES) | 138–143 | **15.2 MB** | `ceape_initial_video.mp4` + intro video ≈ 11.8 MB, Google Maps ≈ 1 MB |
| Resources | 78 | 2.3 MB | banner video 1.3 MB + 16:9 PNG tiles |
| Events | 76 | 2.1 MB | banner video 1.2 MB |
| Home | 84 | 2.0 MB | hero/gradient PNGs (1.6 MB images) |
| About Us | 78 | 1.95 MB | 1.56 MB images |
| Photo Gallery | 71 | 1.86 MB | album banners ~1.5 MB |
| Churches | 79 | 0.75 MB | map tiles + Leaflet |
| Legal / author / Frota CODE | 61–65 | ~0.5 MB | global header/footer only |

**Baseline cost of the global chrome** (empty pages): ~0.5 MB and ~62 requests — 21–22 stylesheets, ~25 images (PNG icons, flags, partner logos), 3 render-blocking scripts.

**Image issues**
- 25–43 `<img>` per page; **12–24 per page without `srcset`**; lazy-loading only on some (0 on Churches/legal).
- **~95% PNG/JPG**; WebP only on 2026 uploads. Largest: `elder-comforts-crying-kid.webp` 341 KB, gallery banners ~300 KB, `coe_above_drone_photo.jpg` 275 KB, `coe-european_conference-01.png` 247 KB, `brother_preaching…gradient-1536x953.png` 236 KB.
- 4–10 oversized images per page (natural width > 2× rendered), e.g. 1024px PNG icons shown at 140px.
- Flags loaded over `http://` → **mixed-content** warnings (ES Offers/Resources console).

**Render-blocking:** `jquery.min.js`, `jquery-migrate.min.js`, `trp-frontend-language-switcher.js` in `<head>` without `defer`; 21–29 blocking stylesheets.

**Console errors:** 404 for a resource on Home (EN+ES); `postMessage` origin error from the Maps embed on CEAPE; mixed content on ES pages.

---

## 4. Accessibility (axe-core 4.x on all 24 pages + keyboard probe + Lighthouse)

| Rule | Impact | Pages | Nodes | Examples |
|---|---|---|---|---|
| `link-name` — links without discernible text | **serious** | 24/24 | 184 | Footer social icons, partner logos, header logo link, gallery album cards, home activity tiles' image links, About social icons |
| `color-contrast` | **serious** | 8 | 26 | Author H1, light-grey text on white, white text on light photo areas |
| `link-in-text-block` — links distinguished by color only | serious | 4 | 12 | Legal pages external links, `staff@…` mailto on About |
| `page-has-heading-one` | moderate | **18/24** | 18 | Every page except legal + author archive |
| `heading-order` | moderate | 2 | 2 | About: H2 → H4 ("We want to meet you!") |
| `region` | moderate | 2 | 20 | Content outside landmarks (Home) |
| `landmark-one-main` | moderate | 2 | 2 | Home has no `<main>` |
| `skip-link` | moderate | 2 | 2 | "Skip to content" points to `#content`, which doesn't exist on Elementor-canvas pages |
| `aria-allowed-role` | minor | 6 | 6 | `<video role="presentation">` |

**Manual / probe findings (not caught by axe)**
- **Language switcher is unusable**: `div onclick` items (not focusable, no role), and it doesn't switch language anyway.
- **Mobile hamburger has no accessible name** (`aria-label` missing).
- **Keyboard order on CEAPE**: after the header, 7 tab stops land on hidden/background `<video>` elements and 8 duplicate stops on the same Google Maps address before reaching content; 14/25 stops have no visible focus indicator there.
- On About, 16 of the first 25 focus stops are off-screen (content below the fold receiving focus while the sticky header covers it).
- Focus indicator is the browser default (1px auto outline); not styled for the navy background.
- Decorative "ghost" titles (EVENTS/OFFERS) and text baked into images (event artwork, gallery album names) → content invisible to screen readers.
- Background videos autoplay with no pause control (WCAG 2.2.2 for >5 s moving content).
- `lang` attributes are correct (`en-GB` / `es-ES`) but untranslated English titles on ES pages are announced with Spanish pronunciation.
- Lighthouse a11y "accessibility tree not well-formed" on all runs; Privacy Policy scores lowest (81).

---

## 5. SEO

| Issue | Scope | Detail |
|---|---|---|
| **No meta descriptions** | 24/24 | No SEO plugin installed |
| **No Open Graph / Twitter tags** | 24/24 | Shared links on WhatsApp/Instagram/Facebook show no image/description — important for a ministry that spreads via messaging |
| **No structured data** | 24/24 | Missing `Organization`/`NGO`, `Church` (×5 locations with addresses & service times), `Event` (Valencia, Madrid), `WebSite` |
| **Missing H1** | 18/24 | Page titles are H2s or images; legal H1 contains a zero-width space (`Privacy Policy​`) also present in the `<title>` |
| **Spanish pages not in sitemap** | 12 URLs | `wp-sitemap.xml` lists only EN pages; TranslatePress sitemap integration not active |
| **Spanish `<title>`s untranslated** | 12/12 | e.g. `/es/about-us/` → "About Us – Life for All Europe" |
| **English slugs on Spanish pages** | 12 | `/es/about-us/`, `/es/offers/`… (TranslatePress slug translation off) |
| **Broken robots.txt sitemap refs** | 5 | `sitemap-1.xml`…`sitemap-5.xml` declared → all 404 (and slow) |
| **Author archive indexable** | 2 | `/author/ivenyyqszj66/` (+ ES) in sitemap, exposes the admin login slug ("LFAE-ADM"), no canonical, 5 words |
| **Placeholder page indexable** | 2 | `/frota-code/` shows "PAGE INACCESSIBLE" (5 words), linked from the mobile footer |
| **Thin content** | 8 | Photo Gallery (5 words), Frota CODE (5), Resources (41), Offers (42), Events (37), Churches (97) — most meaning lives in images/Drive |
| **PT advertised, not provided** | — | Switcher offers PT; `/pt/` 404, `/pt/about-us/` → 301 to EN |
| **hreflang** | OK | EN/ES reciprocal + `x-default` missing (only `en-GB`, `en`, `es-ES`, `es`) |
| **Canonicals** | OK | Self-referencing on all pages except author archive |
| **Titles** | OK-ish | Unique, but generic ("Events – Life for All Europe"), no location/keywords; 19–38 chars |
| **URL structure** | OK | Flat, short, lowercase. Mixed internal links with/without trailing slash (`/churches` vs `/churches/`) → extra redirects avoided only because WP serves both |
| **Robots meta** | `max-image-preview:large` only | fine |
| **Internal linking** | weak | Every page links to every page via header/footer, but almost no contextual links in content; "Immersion" (a key program) is an off-site link |

---

## 6. Security / hygiene notes (observed passively)

- Admin username slug exposed via author archive & sitemap — remove the users sitemap and author archives, rename the display slug.
- WordPress REST API (`/wp-json/`) timed out (30 s) on every request during the audit — either rate-limited/blocked by the host (fine) or misbehaving (worth checking; slow responses also affect `/sitemap-N.xml` 404s, which took >30 s).
- Generator meta reveals exact WP version.
- Mixed-content `http://` image URLs.
- Third-party scripts from public CDNs (unpkg, jsDelivr) without SRI; data file fetched live from a personal GitHub repo (supply-chain + availability risk).
- GDPR: Privacy Policy states "only strictly necessary cookies" and promises a consent banner before any media embeds, yet Google Maps (CEAPE) and OSM/unpkg/jsDelivr/GitHub requests send visitor IPs to third parties without consent. The policy also has inconsistent dates (Effective 27/06/2025 vs Last updated 18/06/2025).
- Possible font licensing issue (Fontspring demo font in production).
