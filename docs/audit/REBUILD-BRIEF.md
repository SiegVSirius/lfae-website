# REBUILD BRIEF — Life for All Europe (lifeforall-europe.org)

_Main deliverable of the site audit performed 2026-11-27. Self-contained: a builder should be able to create the new site from this brief plus the content in `pages/*/content.md` and assets in `assets/`, without visiting the old site. Supporting detail: `design-system.md`, `technical.md`, `content-ux.md`, `urls.json`._

---

## 1. Executive summary

**What it is.** The European website of *Life for All Europe* (LFAE), the public ministry identity of the legal entity **ACIP**: a Christian church network with congregations in **Madrid, Lisbon, Porto, Torres Vedras (Work Center "COE") and Kleinglattbach (DE)**, European conferences, a missionary-training centre (**CEAPE**), youth/women/teen programs, and media channels (YouTube, Spotify, Instagram). It's a small brochure site: **12 pages × 2 languages (EN + ES) = 24 URLs**, built in WordPress 6.8 + Elementor Pro + TranslatePress on Hostinger. Members are the main real users (events, church addresses, materials, photos, giving).

**Biggest problems (by impact)**
1. **Multilingual is broken.** The visible EN/ES/PT switcher is a decorative script that never changes language; the Spanish site is unreachable from the UI, has English titles/slugs and isn't in the sitemap; **Portuguese is offered but doesn't exist** — although 3 of 5 churches are in Portugal.
2. **Stale / broken content.** Past events (2025, and Valencia Sept 2026) still promoted as current or "Registration is Open!"; half the photo albums never load; a "Page inaccessible" placeholder (Frota CODE) is linked in the mobile footer; WordPress author archive exposes the admin slug.
3. **Content lives elsewhere.** Registrations (Google Forms), resources and photos (Google Drive), Immersion (external Brazilian blog), contact (mailto/Gmail). The site is mostly a set of image tiles linking out; text is locked inside images (event names/dates, album names).
4. **No discoverability basics.** 0/24 pages have meta descriptions, Open Graph tags or structured data; 18/24 have no H1 — poor link previews on WhatsApp/Instagram where this audience shares.
5. **Weight & accessibility.** Autoplay hero videos make Offers ~16 MB and CEAPE ~15 MB; every page has icon-only links without names (184 nodes), unlabeled hamburger, non-keyboard language switcher, no `<main>`/H1, low-contrast text over photos.
6. **Design inconsistency & risk.** No token system (6 H2 sizes, 3 link blues, theme-default pink links leaking), 3 icon styles, a **Fontspring demo font in production**, third-party requests (Google Maps, CDNs, GitHub) contradicting the privacy policy's "no non-essential embeds" statement.

What's good: a recognizable brand (crown logo, navy/off-white), authentic photography, solid About/Statement of Faith and CEAPE copy, structured church data, clear giving options, thorough GDPR policy, and decent lab performance on light pages (CLS ≈ 0).

---

## 2. What to keep

**Brand**
- Crown logo + "LIFE FOR ALL / Europe" wordmark (request vector originals — only PNGs exist; see `assets/logo/`).
- Color duo **navy #153240 + off-white #FCFCFC**; 10px radius; outline-on-navy button style.
- Geometric sans voice (Helixa) for UI/body + an extended display face for big titles — **if licensed** (see open questions).
- Documentary photography (conferences, worship, COE building, youth) — `assets/hero-images/` + uploads referenced in each `meta.json`.
- Campaign identities per event (Genesis, Buscadores, Conduzidos, Mulheres Conectadas, Assumir o Risco) as event artwork, not as page text.

**Content** (reuse verbatim, then edit)
- Mission / vision / values, **10-point Statement of Faith** (`pages/about-us/content.md`).
- CEAPE vision, purpose, scripture, routine, facilities, coordination team, location (`pages/ceape/content.md`).
- Church directory data (name, country, address, service time, coordinates) (`pages/churches/content.md`, Google Maps coordinates in `urls.json` external links).
- Giving methods: Stripe payment link, MB WAY number, SEPA IBAN (`pages/offers/content.md`).
- Privacy Policy & Terms (ACIP as controller) — update, don't rewrite.
- Spanish translations of all of the above (`pages/es--*/content.md`).

**Patterns that work**
- Sticky slim header with Donate always visible.
- Home "activity" shortcut tiles (as a concept).
- Church list + map side-by-side.
- Event card: artwork + key facts + one primary button.
- Mobile full-screen menu that closes on Esc.

---

## 3. What to fix or drop (prioritized)

| # | Priority | Item | Action |
|---|---|---|---|
| 1 | **P0** | Fake language switcher; ES unreachable; PT missing | Real locale routing (EN/ES/PT), working accessible switcher that keeps the current page, translated titles/slugs/alts, hreflang incl. `x-default`, per-locale sitemaps |
| 2 | **P0** | Outdated events, "open" registration for past event, duplicate slides | Events as structured entries with dates → automatic upcoming/past sorting; past events → archive |
| 3 | **P0** | Broken photo albums (3/6), Frota CODE placeholder, author archive | Rebuild gallery as album pages; remove placeholder & author archives (410) |
| 4 | **P0** | Font licensing (Zuumerough demo; confirm Helixa/Portico) | License or replace (see §6) |
| 5 | **P1** | No meta descriptions/OG/structured data, missing H1s | Per-page SEO fields + default OG image; JSON-LD Organization, Church ×5 (`Place`/`Church` with `openingHours`), Event, BreadcrumbList |
| 6 | **P1** | 15–16 MB autoplay videos | Remove autoplay background video on mobile; poster image + click-to-play; compress to ≤2 MB loops (or drop) |
| 7 | **P1** | Accessibility (link names, labels, focus, landmarks, contrast, motion) | Target WCAG 2.2 AA; see component specs |
| 8 | **P1** | Text in images (event titles/dates, album names, resource names, tile labels) | All meaningful text as HTML; images decorative or with alt |
| 9 | **P1** | Contact is mailto/Gmail; "connect you with brothers in your city" has no mechanism | Contact form with "nearest church" select + per-church contacts |
| 10 | **P1** | Privacy/GDPR mismatch (Maps, CDNs, GitHub) | Self-host all scripts/data; static map images or consent-gated maps; update policy |
| 11 | **P2** | Labels: "Offers", "Immersion" (external), "More" dropdown | Rename to **Give**; on-site Programs hub with Immersion page; flatten nav |
| 12 | **P2** | Inconsistent typography/colors/icons | Token system (§6), SVG icon set, single button system |
| 13 | **P2** | Thin pages (Events 37 words, Resources 41, Offers 42) | Add explanatory copy, FAQ, purpose of giving, program details |
| 14 | **P2** | Copy errors ("We welcome to…", "Your support make us grow", "War Screams", duplicate captions) | Copy edit in all locales |
| 15 | **P3** | robots.txt lists 5 dead sitemaps; generator meta; mixed-content flags; render-blocking jQuery | Solved by new stack; clean robots.txt |
| **Drop** | | Frota CODE page, author archives, WP users sitemap, decorative ghost titles, background videos as default, 3 duplicated social-link blocks per page, the custom flag dropdown | |

---

## 4. Proposed sitemap & navigation

EN stays at the root (preserves current URLs/backlinks); ES and PT under prefixes with **localized slugs**.

```
/                              Home
├── about/                     About us (story, mission/vision/values, leadership, network & partners)
│   └── beliefs/               What we believe (Statement of Faith)
├── churches/                  Find a church (list + map)
│   ├── madrid/
│   ├── lisbon/
│   ├── porto/
│   ├── torres-vedras/         Work Center (COE) – Life for All Europe
│   └── kleinglattbach/
├── events/                    Upcoming events (+ past events archive section)
│   └── <event-slug>/          e.g. spanish-conference-2026, fellowship-valencia-2026
├── programs/                  Programs hub
│   ├── ceape/                 Missionary training centre (+ how to apply)
│   ├── immersion/             English immersion (explains + links to external program)
│   ├── youth/                 Troops and Captains            (content needed)
│   ├── connected-woman/       Mulheres Conectadas / Connected Woman (content needed)
│   └── teenage-house/                                          (content needed)
├── resources/                 Resource library (filter by type / event / year → Drive)
├── photos/                    Albums index
│   └── <album-slug>/          Album page (grid + lightbox + "open in Drive")
├── give/                      Give / Donate
├── contact/                   Contact form + general email + per-church contacts
├── privacy-policy/
└── terms-of-service/

/es/ …  sobre-nosotros/ (creencias/), iglesias/ (madrid/, lisboa/, oporto/, torres-vedras/, kleinglattbach/),
        eventos/, programas/ (ceape/, inmersion/, jovenes/, mujeres-conectadas/, casa-adolescente/),
        recursos/, fotos/, donar/, contacto/, politica-de-privacidad/, terminos-de-servicio/
/pt/ …  sobre-nos/ (cremos/), igrejas/ (madrid/, lisboa/, porto/, torres-vedras/, kleinglattbach/),
        eventos/, programas/ (ceape/, imersao/, jovens/, mulheres-conectadas/, casa-adolescente/),
        recursos/, fotos/, doar/, contacto/, politica-de-privacidade/, termos-de-servico/
```

**Primary navigation (desktop):** Churches · Events · Programs ▾ (CEAPE, Immersion, Youth, Connected Woman, Teenage House) · Resources · Photos · About ▾ (About us, What we believe, Contact) · [🌐 EN ▾] · **[Give]**
**Mobile:** header = logo · Give button · hamburger (`aria-label="Menu"`); menu panel lists the same items + language links (text, not flags) + social links.
**Footer:** short "who we are" line + logo · Visit (churches list) · Explore (Events, Programs, Resources, Photos) · About (About, Beliefs, Contact, Give) · Follow (YouTube, Spotify, Instagram — with names) · Partners (Editora Árvore da Vida, IVPT) · legal line: "© Life for All Europe — a ministry of ACIP" + Privacy · Terms · language links.

---

## 5. Page templates & components

| Template | Used by | Components / sections |
|---|---|---|
| **Home** | `/` | Hero (photo, H1 "Life for All Europe — churches across Europe…" + 1-line value prop, CTAs: *Find a church* / *Upcoming events*) · Quick links (Churches, Events, Programs, Resources, Photos, Give) · Next events (2–3 EventCards, auto) · Church finder teaser (map thumbnail + list) · Mission/vision split sections · Media strip (latest YouTube/Spotify — link-out, no embed until consent) · Give CTA band |
| **Content page** | About, Beliefs, Immersion, generic | PageHeader (H1 + intro + optional image) · RichText (headings, lists, quotes/scripture callouts) · SplitSection · CTA band |
| **Program page** | CEAPE, Youth, Connected Woman, Teenage House, Immersion | PageHeader · KeyFacts (who / duration / location / cost / language) · RichText · Scripture quote · Feature list (routine) · Image gallery (facilities) · Team list · Location (static map + address) · FAQ accordion · Apply/Contact form or external link · Video (click-to-play) |
| **Church directory** | `/churches/` | PageHeader · Filter by country · ChurchCard list · Map (static or lightweight, self-hosted tiles/data) |
| **Church detail** | `/churches/<city>/` | H1 city · photo · address + "Directions" · service times · contact (person/phone/WhatsApp/email) · "What to expect" · upcoming events at this church · JSON-LD Church |
| **Events index** | `/events/` | PageHeader · Upcoming EventCards (sorted, status badge: Open / Coming soon / Full) · Past events (collapsed, by year) |
| **Event detail** | `/events/<slug>/` | Event artwork · H1 · date range · city/venue + map link · description · agenda/schedule · speakers (optional) · price/registration info · Register button (form or external) · add-to-calendar (.ics) · JSON-LD Event · related resources/photos |
| **Resource library** | `/resources/` | Filter chips (Utilities, Music & hymns, Conferences, Programs; year) · ResourceCard (title, type, event, year, "Open in Drive ↗") |
| **Photo albums** | `/photos/`, `/photos/<album>/` | AlbumCard (cover, title, date, count) · Album grid (lazy, responsive) · Lightbox (keyboard + swipe) · "View full album in Drive ↗" |
| **Give** | `/give/` | Why give / what it funds · Give options cards (Card/Multibanco via Stripe, MB WAY, SEPA IBAN with copy button) · trust block (ACIP legal name, registration no., contact) · FAQ (receipts, recurring) |
| **Contact** | `/contact/` | ContactForm (name, email, language, nearest church select, message, consent checkbox) · General email · Church contact list · social |
| **Legal** | Privacy, Terms | H1 · TOC · RichText · last-updated date |
| **System** | 404, (cookie notice only if needed) | 404 with search-free links to main sections |

**Global components:** Header (sticky, skip link → `<main id="main">`), LanguageSwitcher (links to the *same page* in each locale, `hreflang`, `lang` on each item), MobileMenu (dialog, focus trap, Esc, labelled toggle with `aria-expanded`), Footer, Button (primary/secondary/outline-on-dark/link; sizes sm/md), Card variants (Event, Church, Resource, Album, Give), SplitSection, CTA band, Badge, Accordion (FAQ), Quote/Scripture callout, Breadcrumbs, SEO head (title, description, canonical, hreflang, OG/Twitter, JSON-LD), Image (responsive AVIF/WebP, width/height, lazy below fold), VideoPlayer (poster + click-to-play, captions).

---

## 6. Design direction & refined tokens

Evolve, don't replace: same navy/off-white identity, cleaner hierarchy, AA contrast, one accent color for actions, SVG icons.

```css
:root {
  /* Color — brand */
  --color-navy-900: #0D242E;   /* deepest, footer bottom bar / hover on navy */
  --color-navy-800: #153240;   /* brand primary: header, footer, primary buttons */
  --color-navy-600: #1F4A5E;   /* hover/active on light bg */
  --color-navy-100: #E6EEF2;   /* tinted section bg */
  --color-paper:    #FCFCFC;   /* text on dark, light surfaces */
  --color-white:    #FFFFFF;
  /* Color — neutrals (single scale replaces #333/#191919/#bbb/#dbdbdb/#e0e0e0/#f4f4f4) */
  --color-ink-900: #1A1F24;    /* headings on light */
  --color-ink-700: #333B42;    /* body text (≈ current #333) */
  --color-ink-500: #5E6A73;    /* secondary text — 5.6:1 on white */
  --color-line:    #DCE3E7;
  --color-surface: #F4F6F7;
  /* Color — accent & functional */
  --color-accent:    #C8A24A; /* warm gold for the crown/highlights & focus ring on navy (needs brand sign-off) */
  --color-link:      #1F5F7A; /* ONE link color on light bg (replaces #cc3366/#124e6a/#37779a) — 6.9:1 */
  --color-success:   #2E7D4F;
  --color-warning:   #9A6700;
  --color-danger:    #B3261E;
  /* Campaign colors are allowed ONLY inside event artwork/cards (e.g. maroon #371515, olive #364025). */

  /* Typography */
  --font-sans: "Helixa", "Inter", system-ui, sans-serif;     /* if Helixa not licensed → Inter / Manrope */
  --font-display: "Portico", "Archivo Expanded", "Helixa", sans-serif; /* titles only, never body */
  --text-xs: .8125rem;  --text-sm: .9375rem; --text-base: 1.0625rem; /* 17px body */
  --text-lg: 1.25rem;   --text-xl: 1.5rem;   --text-2xl: 2rem;
  --text-3xl: clamp(2.25rem, 1.6rem + 2.4vw, 3rem);   /* H1 page titles */
  --text-display: clamp(2.75rem, 1.8rem + 4vw, 4.5rem); /* home hero */
  --leading-tight: 1.15; --leading-snug: 1.3; --leading-body: 1.6;
  --weight-light: 300; --weight-regular: 400; --weight-medium: 500; --weight-bold: 700;
  /* H1 = 3xl/bold, H2 = 2xl/bold, H3 = xl/medium, H4 = lg/medium; uppercase only for eyebrow labels (text-sm, +0.08em) */

  /* Spacing — 4px base */
  --space-1: .25rem; --space-2: .5rem; --space-3: .75rem; --space-4: 1rem; --space-5: 1.5rem;
  --space-6: 2rem;   --space-7: 3rem;  --space-8: 4rem;   --space-9: 6rem;  /* section padding: 8 mobile / 9 desktop */
  --container: 72rem; --container-narrow: 44rem; /* text measure ≈ 70ch */

  /* Shape & depth */
  --radius-sm: 6px; --radius-md: 10px; /* keep 10px as the signature radius */ --radius-lg: 16px; --radius-pill: 999px;
  --shadow-sm: 0 1px 2px rgb(13 36 46 / .08);
  --shadow-md: 0 4px 14px rgb(13 36 46 / .12);
  --shadow-header: 0 2px 10px rgb(0 0 0 / .25);
  --focus-ring: 0 0 0 3px var(--color-paper), 0 0 0 5px var(--color-navy-800); /* on light; on dark use accent */

  /* Motion */
  --ease-out: cubic-bezier(.2,.7,.2,1); --dur-fast: 150ms; --dur-base: 250ms;
}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
/* Breakpoints: sm 640, md 768, lg 1024, xl 1280 */
```

**Direction notes**
- Hero: real H1 text over photos with a CSS gradient overlay (no baked gradients); no ghosted giant words.
- Buttons: Primary = navy filled / paper text; on dark = paper filled / navy text; Secondary = 2px outline; all 44px min height, visible focus ring.
- Icons: one SVG set (e.g. Lucide/Phosphor, 1.5–2px stroke) recolorable to navy/paper; social icons with visible or sr-only names.
- Logo: produce SVG (full lockup, crown-only, mono white/navy); favicon SVG + PNG set + `apple-touch-icon`.
- Imagery: 16:9 / 4:5 crops, AVIF/WebP, warm documentary style; never put text in images that also needs to be read.
- Dark navy sections alternate with white/`--color-surface` sections; max 1 campaign color per event card.
- Fonts: WOFF2, subset (Latin + Latin-Ext for PT/ES/DE), `font-display: swap`, preload 2 weights max.

---

## 7. Recommended tech stack

**Recommendation: Astro (static site) + headless CMS with native localization (Sanity, free tier) + Cloudflare Pages (EU-friendly, free) — or Decap/Pages CMS if the team prefers Git-based editing with zero vendor accounts.**

| Need | Choice | Why |
|---|---|---|
| Framework | **Astro 5** | Ships zero JS by default (content site), built-in i18n routing (`/`, `/es/`, `/pt/`), image optimization (AVIF/WebP, width/height), excellent Lighthouse out of the box, easy for future contributors |
| Content editing | **Sanity** (structured: Event, Church, Program, Resource, Album, Page with per-field localization) | Volunteers edit events/churches as forms, not page-builder layouts → consistent design; scheduled/past events automatic; free tier sufficient. *Alt:* Decap CMS (Git-based, no DB, simpler but weaker i18n UX). |
| Hosting | **Cloudflare Pages** (or Netlify) | Free, global CDN incl. EU, instant cache, HTTPS, `_redirects` for 301s, preview deploys per change; removes PHP/WordPress patching & security exposure |
| Forms | **Start:** keep Google Forms for event registration (embedded link-out); contact form via **Cloudflare Pages Functions + email** (or Formspree/Tally EU) | No backend to maintain; GDPR-documented; open question on replacing Google Forms |
| Donations | **Keep Stripe Payment Link** (+ enable recurring via Stripe Checkout later); MB WAY & IBAN as text with copy buttons | Already working; no PCI scope |
| Maps | Static map images (generated at build) + "Open in Google/Apple Maps" links; optional MapLibre with self-hosted tiles behind consent | Fixes 5 s LCP and third-party data leaks |
| Photos/resources | Keep **Google Drive** as storage; CMS stores album/resource metadata + cover; build fetches thumbnails (or editors upload a selection) | Members already use Drive; site provides the navigation layer |
| Video | YouTube (unlisted) with click-to-load facade, or compressed self-hosted MP4 ≤2 MB with poster | Removes 15 MB payloads |
| Analytics | **Plausible or Umami (EU-hosted, cookieless)** | Measure registrations/giving without a cookie banner |
| SEO | Astro SEO component + `@astrojs/sitemap` (per-locale) + JSON-LD | Fixes all §5 SEO gaps |
| A11y QA | axe + Lighthouse CI in the deploy pipeline | Keeps WCAG 2.2 AA |

**If the team must stay on WordPress** (familiarity): use a block theme (no Elementor), TranslatePress Business with slug translation + its real switcher, an SEO plugin (Yoast/Rank Math), Custom Post Types for Events/Churches, WP Rocket/LiteSpeed cache, self-hosted WOFF2. This fixes content issues but keeps the maintenance/security burden.

---

## 8. SEO migration plan (old → new, 301 unless noted)

Implement via `_redirects` (Cloudflare/Netlify) or server rules. Old URLs also resolve without trailing slash — redirect both forms.

| Old URL | New URL | Code |
|---|---|---|
| `/` | `/` | — |
| `/about-us/` | `/about/` | 301 |
| `/events/` | `/events/` | — |
| `/churches/` | `/churches/` | — |
| `/ceape/` | `/programs/ceape/` | 301 |
| `/offers/` | `/give/` | 301 |
| `/resources/` | `/resources/` | — |
| `/photo-gallery/` | `/photos/` | 301 |
| `/privacy-policy/` | `/privacy-policy/` | — |
| `/terms-of-service/` | `/terms-of-service/` | — |
| `/frota-code/` | — | **410** (or redirect to `/` if it's meant to come back — open question) |
| `/author/ivenyyqszj66/` | — | **410** |
| `/es/` | `/es/` | — |
| `/es/about-us/` | `/es/sobre-nosotros/` | 301 |
| `/es/events/` | `/es/eventos/` | 301 |
| `/es/churches/` | `/es/iglesias/` | 301 |
| `/es/ceape/` | `/es/programas/ceape/` | 301 |
| `/es/offers/` | `/es/donar/` | 301 |
| `/es/resources/` | `/es/recursos/` | 301 |
| `/es/photo-gallery/` | `/es/fotos/` | 301 |
| `/es/privacy-policy/` | `/es/politica-de-privacidad/` | 301 |
| `/es/terms-of-service/` | `/es/terminos-de-servicio/` | 301 |
| `/es/frota-code/` | — | 410 |
| `/es/author/ivenyyqszj66/` | — | 410 |
| `/pt/*` | `/pt/` equivalents (new) | currently 404/301→EN; no redirect needed |
| `/sitemap.xml`, `/wp-sitemap.xml`, `/wp-sitemap-*.xml` | `/sitemap-index.xml` | 301 |
| `/sitemap-1.xml` … `/sitemap-5.xml` | — | 410 (and remove from robots.txt) |
| `/feed/`, `/comments/feed/`, `/es/feed/` | `/` | 301 (or 410) |
| `/wp-content/uploads/*` (images/videos linked from social posts, Drive docs, WhatsApp) | keep a copy of referenced files at the same path, **or** 301 to new asset URLs | 301 — check social posts first (open question) |

**Migration checklist**
1. Before launch: export the full `wp-content/uploads` (images, MP4s, fonts) and a WordPress XML export as an archive.
2. Implement redirects + run `scripts/discover.py`-style crawl against staging using the old URL list in `urls.json` → every old URL must return 200/301/410, never 404.
3. Set canonical + hreflang (`en`, `es`, `pt`, `x-default` → EN) on every page; per-locale sitemaps; robots.txt with only the new sitemap index.
4. Verify domain in **Google Search Console** (and Bing), submit sitemap, monitor coverage for 4–8 weeks.
5. Update links on Instagram bio, YouTube/Spotify descriptions, Google Business profiles of churches (if any), and partner sites (IVPT, Árvore da Vida).
6. Keep the Stripe Payment Link URL unchanged (printed materials/QR codes may reference it).

---

## 9. Functionality checklist (nothing to lose)

- [ ] **Languages:** EN (default), ES (existing translations), PT (new) — working switcher preserving page; DE? (open question; Kleinglattbach church)
- [ ] **Sticky header** with Donate/Give always visible (incl. mobile)
- [ ] **Mobile menu** (dialog, Esc to close, focus trap, labelled toggle)
- [ ] **Events:** list, status (Open / Coming soon / Closed), registration link (currently Google Forms: Valencia `forms.gle/2rwjqw1zPJisb1xt5`; 8 more forms linked across pages — see `urls.json.external_links`), past events archive, add-to-calendar
- [ ] **Churches:** 5 locations with address, service time, map link (coordinates: Madrid 40.461296,-3.702508 · Lisbon 38.724395,-9.140555 · Porto 41.167453,-8.610805 · Torres Vedras 39.13016,-9.319465 · Kleinglattbach 48.953545,8.983454), overview map
- [ ] **CEAPE:** program info, video, location map, contacts (Tarik +34 664 82 65 95, Josman +351 916 945 048, ceapecoe@gmail.com) → plus application form
- [ ] **Giving:** Stripe Payment Link `donate.stripe.com/8wM7vp3YEa8XaDC144`; MB WAY +351 912 575 548; SEPA IBAN PT50 0045 8700 4040 4735 3284 8 (beneficiary LFAE) — verify all before launch
- [ ] **Resources:** 14 Google Drive folders (Visual identity, War cries, Hymns & lyrics, Holyrics files, Investors, CEAPE, Teenage House, Connected Woman, Work Center, 5 conference packs) — URLs in `pages/resources/meta.json`
- [ ] **Photo albums:** 6 albums (Assumir o Risco 2026, Génesis 2026, Os Buscadores 2025, Mulheres Conectadas 2025, Conduzidos, Mulheres Conectadas 2024) sourced from Drive; lightbox; "view all in Drive"
- [ ] **Contact:** general email `staff@lifeforall-europe.org`; new contact form with routing to nearest church
- [ ] **Social links:** Instagram `life.for.all.europe`, YouTube `@lifeforall-europe`, Spotify show `7omrpEfEN794JONo8jfQpV`
- [ ] **Partner links:** Editora Árvore da Vida (arvoredavida.org.br), Instituto Vida Para Todos (institutovidaparatodos.org.br), Immersion program (oquetemosvistoeouvido.com.br/category/imersao/imersao-ingles/)
- [ ] **Legal:** Privacy Policy, Terms (EN/ES/PT), updated for new processors (host, form tool, analytics)
- [ ] **Video:** hero/banner videos (`/wp-content/uploads/2025/04/Video-Banner-Events.mp4`, `2025/05/Offers-Banner-Video.mp4`, `2025/05/Banner-Video-Resources.mp4`, `2026/04/ceape_initial_video.mp4`, `2026/04/edit_introduction_video_of_ceape.mp4`) — re-encode or move to YouTube
- [ ] **SEO:** titles, descriptions, OG images, JSON-LD, sitemaps, hreflang, 301s
- [ ] **Analytics** (new, cookieless) + Search Console
- [ ] **404 page**, favicon set, social share image
- [ ] **No search** exists today — not needed at this size (open question)
- [ ] **No login/members area** exists today

---

## 10. Open questions (answer before the build)

1. **Languages:** Is Portuguese required at launch? German (Kleinglattbach)? Who translates and reviews (ES currently has untranslated titles/alts)? Is English really the default, or should PT/ES be primary for SEO?
2. **Fonts:** Do you hold webfont licenses for **Helixa** and **Portico**? Zuumerough is a Fontspring *demo* file — buy it, or replace?
3. **Logo files:** Can you supply vector (SVG/AI/PDF) logos and the brand guidelines from the "LFAE Visual Identity" Drive folder?
4. **Editors:** Who will update the site (events, albums) and how technical are they? (Decides Sanity vs Git-based CMS vs staying on WordPress.)
5. **Registrations:** Keep Google Forms (and Sheets workflows / WhatsApp payment proofs), or move to an on-site form tool? Do events take payments?
6. **Frota CODE:** What is it — internal tool, future project? Remove, keep private, or build?
7. **Resources visibility:** Should "Investors", "Holyrics files" and other Drive folders stay publicly linked? Are Drive sharing permissions intentionally public?
8. **Immersion:** Will it stay on the Brazilian site, or should LFAE host its own Immersion page/content?
9. **Programs:** Do you want pages for Troops and Captains, Connected Woman, Teenage House? Who provides the copy and photos?
10. **Leadership & trust:** Can the site name leaders/contacts and show ACIP's legal details (registration number/NIF, address) on Give and Contact pages?
11. **Per-church contacts:** Is there a contact person/phone/WhatsApp per church that can be published?
12. **Photos consent:** Does the photo-use policy (privacy §9) cover publishing albums publicly, incl. minors?
13. **Analytics:** OK to add cookieless analytics (Plausible/Umami)? Any goals to track (registrations, donations)?
14. **Hosting/domain:** Who controls the domain DNS and the Hostinger account? Any email (staff@) hosted there that must not be disrupted during migration?
15. **Old media links:** Are `wp-content/uploads` URLs (images/videos) shared in social posts, QR codes or printed materials that must keep working?
16. **Recurring giving:** Should Stripe offer monthly donations? Do donors need receipts (tax deduction in PT/ES)?
17. **Livestreams:** Should the site show a live/upcoming YouTube stream schedule?
18. **Timeline & budget:** Launch date target (e.g. before the next European conference)? Paid services acceptable (fonts, CMS, form tool), or free tiers only?
