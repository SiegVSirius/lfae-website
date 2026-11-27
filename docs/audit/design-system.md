# Design system — lifeforall-europe.org (as built)

_Extracted 2026-11-27 from computed styles of every visible element on all 24 pages (`pages/*/styles.json`, aggregated in `analysis/design.json`), screenshots, and hover/keyboard probes. Built with **Elementor + Elementor Pro on the Hello Elementor theme**; there is no coherent token system — values are set per-widget, which explains most of the inconsistencies below._

---

## 1. Color palette

### Core brand colors (consistent, keep)

| Token (proposed) | Hex | Where it is used | Frequency |
|---|---|---|---|
| `brand-navy` | **#153240** | Sticky header bg, footer bg, home "activities" band, primary filled buttons (Offers "DONATE", gallery "LOOK ALL IN DRIVE"), H2 text on light backgrounds | bg on 22/24 pages; most-used non-neutral |
| `surface-light` / `on-dark` | **#FCFCFC** | All text on navy (nav, footer, headings), outline-button borders (2px), light card bg | 966 text nodes — the default "white" |
| `text-body` | **#333333** | Body paragraphs & lists on white (About, legal, CEAPE) | 550 nodes |
| `white` | #FFFFFF | Page background, white cards | — |

### Section / campaign accent colors (one-off, inconsistent)

| Hex | Where | Note |
|---|---|---|
| #371515 (deep maroon) | Events page event-card panel + headings | Taken from the "Iglesias en España" campaign art |
| #1B2920 | Events slider headings | one-off |
| #364025 / #899064 (olive) | CEAPE page section bg + text | CEAPE sub-brand, not reused elsewhere |
| #A9E3FF | About Us H4 ("We want to meet you!") | Light blue, low contrast on white areas |
| #124E6A / #37779A / #8DCDEC | Link colors on legal pages / church cards | 3 different link blues |
| #F4F4F4 / #E0E0E0 / #DBDBDB | Church list cards, resource tiles, borders | 3 different light greys |
| **#CC3366** (pink) | Text links on **every page** (skip link, some inline links) | **Leak from the Hello Elementor theme default link color** — not a brand color. Hover → #333366 |

### Overlays & gradients
- Hero photos use dark overlays (`rgba(0,0,0,.3–.6)`) and white→transparent gradients baked **into the PNG images** (e.g. `*_gradient.png`) rather than CSS.
- WordPress core gradient/color presets (`--wp--preset--*`) are loaded but unused.

### Contrast issues (axe `color-contrast`, 26 nodes on 8 pages)
- Light grey helper text on white, the author archive H1, and white text over un-dimmed photos (homepage "Join us…" heading over a busy photo — visually unreadable in the screenshot, even though axe can't measure text over images).

---

## 2. Typography

### Font families
| Family | Source | Weights loaded | Used for |
|---|---|---|---|
| **Helixa** | Self-hosted `.woff` in `/wp-content/uploads/2025/04/` (Thin, Light, Book, Italic, Bold) | 300, 400, 700 (+italics) | ~95% of all text: body, nav, footer, most headings |
| **Portico** (Outline) | Self-hosted `.woff` | normal | Big decorative page-title words ("EVENTS", "OFFERS" ghosted over hero), some H2/H3 |
| **Zuumerough** | Self-hosted `FONTSPRINGDEMO-ZuumeRoughItalic/Bold.woff` | normal, bold | CEAPE page headings ("Calling on the name of the Lord", etc.) |
| System UI stack (`-apple-system, Segoe UI, Roboto…`) | — | 400/500 | **Fallback leaking**: H1s on legal/author pages, Churches page cards (custom HTML widget), several links |
| Lucida Console | — | — | Leaflet map attribution on Churches |
| Roboto (Google Fonts) | fonts.gstatic.com | — | Only inside the Google Maps embed on CEAPE |

> ⚠️ **Licensing risk:** Zuumerough is served from files literally named `FONTSPRINGDEMO-…` — a Fontspring **demo/trial** license, normally not licensed for web/production use. Helixa and Portico are commercial typefaces — confirm a webfont license exists before reusing them. Fonts were **not** downloaded into `assets/` for this reason; URLs are listed in `assets/manifest.json`.
> Formats are `.woff` only (no `.woff2`) and there is no `font-display` set (Lighthouse "font-display" flag on all pages).

### Size scale actually in use (desktop, computed)
| Role | Size / line-height / weight | Notes |
|---|---|---|
| Body | 16px / 24px / 400 (Helixa Book) | consistent |
| Body large (CEAPE, About lists) | 19.2px / 36–45px / 300–400 | line-heights vary 28.8 → 45px |
| Footer / nav text | 16px / 24px / **300** | light weight on navy |
| H1 | 40px / 48px / 500 (**system font**) | only exists on legal + author pages |
| H2 (section headings) | **32px**/32 700 · 23.04px/23.04 300 · 38.4px · 48px · 64px · 80px | 6+ different "H2" sizes; H2 used for everything (page titles, card titles, footer column titles, even single words) |
| H3 | 35.2px / 54px / 400 (Portico) | rare |
| H4 | 28.8px / 600, #A9E3FF | used once (About) and is *larger visual weight than H3* |
| Display / ghost title | 80–160px Portico, ~20% opacity | "EVENTS", "OFFERS" hero words |
- `text-transform: uppercase` applied to 143 headings/paragraphs ad hoc (e.g. "pHOTO gALLERY" in the source becomes "PHOTO GALLERY").
- Letter-spacing: normal except 1.6px / 4.8px on a few display headings.

**Assessment:** brand voice is a clean geometric sans (Helixa) + an extended display face for big titles — good foundation, but the heading hierarchy is purely visual: semantic levels don't match visual sizes, and 18/24 pages have **no H1**.

---

## 3. Spacing, radii, shadows, breakpoints

- **Spacing:** Elementor container gaps 20px (dominant), 28.8px, 43.2px (=1.8rem/2.7rem multiples of 16px×0.9), 10px, 5px. Section vertical padding ~ 60–120px. No 4/8-px grid; values like 14.4, 21.6, 28.8, 43.2 come from `em`-based Elementor settings.
- **Border radius:** **10px** is the de-facto standard (buttons, nav language pill, images, cards — 154 uses). Also 14.4px (resource/gallery cards), 15px, 25px (church cards), 60px (pill), 50% (icons).
- **Shadows:** 
  - Buttons: `2px 2px 15px -6px rgba(0,0,0,.5)`
  - Header: `0 0 10px rgba(0,0,0,.31)`
  - Cards: `0 4px 10px rgba(0,0,0,.15)` (church cards), `0 0 4px rgba(0,0,0,.69)` (donation cards)
- **Borders:** 2px solid #FCFCFC for outline buttons on navy; 1px #DBDBDB card borders.
- **Breakpoints (from CSS media queries):** Elementor defaults — **mobile ≤767px, tablet 768–1024px, desktop ≥1025px**, plus widescreen ≥1921px. Some custom HTML widgets add their own (575/576, 991/992, 1200).
- Custom language switcher uses **`vw` units** for border, radius and flag size (scales oddly on large/small screens).

---

## 4. Components inventory

| Component | Description (as built) | Variants | Inconsistencies / problems |
|---|---|---|---|
| **Header** | Full-width navy bar, 61px, **sticky** (`position: fixed`, z 99, shadow). Left: crown logo + "LIFE FOR ALL Europe" wordmark. Right: nav links (Events · Churches · Immersion · CEAPE · About Us · More▾), language pill (flag + "EN"), outline **Donate** button. | Desktop only; tablet/mobile swap to hamburger | "Immersion" is an **external** link (Brazilian site) mixed with internal nav without indicator. Mobile header has no Donate or language. |
| **"More" dropdown** | Elementor nested Mega Menu; on hover/click shows 2 icon tiles: PHOTO GALLERY, RESOURCES | — | Only 2 items hidden behind "More"; icons are PNGs |
| **Mobile menu** | Hamburger icon (Elementor icon widget) opens an **Elementor Popup** (full-screen modal, `aria-modal=true`, closes on Esc) listing: Events, Immersion, Churches, CEAPE, About us, Resources, Photo Gallery, Offers | — | Toggle has **no accessible name**; different order & labels from desktop ("About us" vs "About Us"); no language switcher, no Donate CTA. Screenshot: `global/mobile-menu-open.png` |
| **Language switcher** | Custom HTML/JS dropdown (EN/ES/PT flags, `div onclick`) | Header + footer copy | **Non-functional**: `selectFlag()` only swaps the displayed flag — never navigates. Not keyboard operable (divs), flag images over `http://` (mixed content). The real TranslatePress switcher is loaded but not displayed. |
| **Footer** | Navy, 4 columns: logo + Events/Churches · "LINKS & Categories" · "INFORMATION of the Ministry" · "SOCIAL MEDIA Follow us :)" ; bottom bar: language pill, YouTube/Spotify/Instagram icons, crown, Editora Árvore da Vida & IVPT logos, "Offers" outline button (+ "Frota CODE" button on mobile) | Mobile: stacked, centered | Column titles are H2s; arbitrary link grouping (Events and Churches under the logo); icon-only links have no accessible names (axe `link-name`, 184 nodes) |
| **Buttons** | (a) **Outline on dark**: transparent, 2px #FCFCFC border, radius 10px, white text → hover fills #FCFCFC with navy text (Donate, Offers, About Us). (b) **Filled navy**: #153240 bg, white text, radius 10px, shadow (DONATE on Offers, LOOK ALL IN DRIVE). (c) **White filled** on maroon (REGISTER on events). | 3 styles, 2–3 sizes | Transitions 0.3s; no visible focus style beyond browser default; casing inconsistent (Donate / DONATE / REGISTER) |
| **Icon tile grid** (home "activities") | 5 white rounded squares (≈140px) with navy PNG pictograms + uppercase label below, on navy band | Desktop 5-up, mobile 2-up | Icons are raster PNGs (up to 1024px) for 140px display |
| **Hero** | Full-bleed photo or **autoplay muted background video** with ghosted giant title word (Events, Offers, Resources, CEAPE) | Image / video / carousel (Events: 4-slide Swiper) | Videos are 1–15 MB MP4s; title word at ~20% opacity is unreadable and not real text on some pages |
| **Split image/text section** | 50/50 photo + text (home mission/vision, About) with gradient fade baked into image | Left/right alternate | Gradient baked into PNG → heavy images |
| **Event card** | Horizontal card: campaign artwork left, maroon panel right with title, city/country, dates, status ("Registration is Open!"), REGISTER button → Google Form | Open / "coming soon" (no button) | Past events (Spain 2025, Italy 2025) still live in the slider; duplicated "European Conference 2026" slide |
| **Church card + map** | Scrollable list of rounded cards (name, country, address, service time, "See in Google Maps") + **Leaflet/OpenStreetMap** map highlighting countries via GeoJSON fetched from raw.githubusercontent.com | Featured card (navy) for "Centro de Obra" | System font; different link blue; dependency on GitHub raw files |
| **Resource tile** | 16:9 artwork image linking to a Google Drive folder + caption below | "Utilities" and "Conferences" groups | Captions inconsistent ("2025 – GENESIS" used twice for two different banners; "Éxodo banner" alt on a Genesis tile) |
| **Gallery album card** | 16:9 background-image card (no text) → JS loads Drive images into a grid below, with "ALL / IMAGES" filter tabs and "LOOK ALL IN DRIVE" button; images open in **basicLightbox** | 6 albums | Cards have **no text/alt** (link-name violations); albums 4–6 never finish loading (spinner); ~1,000px empty container before first click |
| **Donation card** | White cards w/ shadow: Stripe (button), MB WAY (phone), SEPA (IBAN) | 3 | IBAN shown as plain text (fine) but in uppercase light font; SEPA logo missing in card (empty top area) |
| **Contact block** | Social icon buttons (Instagram/YouTube/Spotify) + mailto | About page | "Contact Us" button scrolls to it; no form |
| **Video player** | Elementor video widget (self-hosted MP4) with poster/fallback image | CEAPE | 11 MB autoload |
| **Accordion/tabs/modals** | Only the Elementor popup (mobile menu) and the gallery lightbox; no accordions or tabs | — | — |
| **Cookie banner** | **None** | — | Privacy policy says one will be added if non-essential embeds are used — but Google Maps, OSM, unpkg, jsDelivr and GitHub are already loaded (see technical.md) |

---

## 5. Logo, icons & imagery

- **Logo:** white crown with dots (7 dots on the crown, one below) + "LIFE FOR ALL" (bold) / "Europe" (light). Variants downloaded to `assets/logo/`: white header icon (`Icono-LFAE.png`), navy full lockup (`LFAE-Logo-Blue.png`), white crown only (`Corona-LFAE-Blanco-1.png`), shadowed hero version (`lfae-shadows-logo.png`). **No SVG logo exists on the site** — all PNG.
- **Favicon:** see `assets/favicon/`.
- **Icons:** raster PNG pictograms (navy, solid style) for activities; social icons in two different PNG sets (white circular in footer, black flat on About) plus Elementor icon-font icons in footer columns → 3 icon styles.
- **Partner/related logos:** Editora Árvore da Vida, Instituto Vida Para Todos (IVPT) — `assets/partners/`.
- **Photography style:** warm, candid documentary photos of conferences, preaching, worship, hugging, youth groups; Portuguese COE (Work Center) architecture. Strong, authentic, people-centric — a real asset. Campaign artwork (Genesis, Buscadores, Conduzidos, Mulheres Conectadas, Assumir o Risco) has distinct per-event identities.
- **Image formats:** mostly PNG/JPG (WebP on newer uploads); many served at 1024–1536px for ~500px slots; gradients baked into images.

---

## 6. Interactions & animations

- **Sticky header** on all breakpoints (Elementor sticky, with "effects" class on scroll).
- **Entrance animations:** Elementor `fadeIn`, `fadeInUp/Left/Right`, `slideIn*`, `zoomIn` on many containers (keyframes loaded on every page; `prefers-reduced-motion` respected only by Elementor core rules).
- **Hover:** outline buttons invert (white bg/navy text); nav links change color; cards/tiles use Elementor `transform` scale on hover (0.3–0.4s transitions); gallery cards scale.
- **Carousels:** Events hero (Swiper, 4 slides, dots + arrows, autoplay).
- **Popups:** mobile menu (Elementor popup). No newsletter/exit-intent popups.
- **Background videos:** autoplay muted loops on Events, Offers, Resources, CEAPE.
- **Lightbox:** basicLightbox (jsDelivr CDN) on gallery images.
- **Map:** Leaflet with zoom +/- controls on Churches.
- **Cookie banner:** none.

---

## 7. What to carry into the rebuild (summary)

Keep: navy #153240 + off-white #FCFCFC duo, Helixa-style geometric sans, crown logo, 10px radius, outline-button-on-navy pattern, documentary photography.
Fix: one link color, one grey scale, a typographic scale with real H1s, SVG logo/icons, licensed fonts in WOFF2, consistent button system, functional accessible language switcher. Refined tokens are proposed in `REBUILD-BRIEF.md §6`.
