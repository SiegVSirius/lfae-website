# DECISIONS — Life for All Europe rebuild

_Last updated: 2026-11-27. These decisions override `docs/audit/REBUILD-BRIEF.md` wherever they differ. Items marked **(derived)** follow from an answer below but were not stated explicitly. Confirm or correct them before the phase that uses them._

---

## 1. Editors and CMS

**Decision:** The site is edited by the project owner and church volunteers, some with no technical knowledge. Ease of use and low maintenance are requirements, not nice-to-haves.

**Consequences:**
- **(derived)** CMS: **Sanity, free plan**. Volunteers edit through a form-based Studio, sign in with Google/email, and need no GitHub account. Git-based CMSs (Decap, Pages CMS) are ruled out because they require GitHub accounts and are harder to use for non-technical editors.
- Phase 1 builds content collections with schemas shaped like the future Sanity models (Event, Church, Program, Resource, Page). The Sanity loader replaces them in a later phase without template rewrites.
- Content models must stay simple: few required fields, clear labels and help text in Portuguese, image upload with automatic cropping, no free-form layout building.
- An editor guide (in Portuguese) covering "add an event" and "edit a page" is part of the launch deliverables.

## 2. Languages

**Decision:** Launch with **Portuguese (default)** and **Spanish**.

**Consequences:**
- PT lives at the root (`/`), ES under `/es/`, both with localized slugs (see brief §4 for slug names).
- **English is not a launch language.** **(derived)** The current English URLs at the root redirect (301) to their Portuguese equivalents (see §11).
- `hreflang`: `pt`, `es`, `x-default` → PT. Sitemaps per locale.
- Portuguese content doesn't exist yet. It will be drafted from the existing EN/ES content and **must be reviewed by a native Portuguese speaker** before launch. The ES content will be corrected (untranslated titles, slugs, alt texts).
- The language switcher shows two options: PT and ES (text labels, no flags).
- German and English can be added later; the i18n setup must allow adding a locale without restructuring.

## 3. Budget

**Decision:** **Free tiers only.**

**Consequences (derived):**
- Hosting: Cloudflare Pages (free).
- CMS: Sanity (free plan).
- Analytics: **Cloudflare Web Analytics** (free, cookieless, no banner needed), on the same platform as hosting.
- Contact form: a free-tier form service or Cloudflare Pages Function. The exact choice will be made in Phase 4, with its monthly submission limits documented here. The general email address remains visible as a fallback.
- **Fonts: free, open-source fonts only, self-hosted as WOFF2.** Proposed: Inter or Manrope for body/UI, Archivo (expanded widths) for display titles. Helixa, Portico and Zuumerough are **not** used unless valid webfont licenses already exist (see Open questions).
- Maps: build-time static map images plus "Open in Google Maps / Apple Maps" links. No paid map API.
- Video: YouTube with a click-to-load facade, or compressed self-hosted files within the free hosting limits.

## 4. Event registrations

**Decision:** keep Google Forms.

**Consequences:**
- The Event model has a generic **registration URL** field plus a registration status (Open / Coming soon / Closed). This works with Google Forms or any future tool, so the build isn't blocked by this decision.

## 5. Events content

**Decision:** **Remove all past events.** Only the framework for creating future events is needed.

**Consequences:**
- No old events are migrated. No past-events archive at launch.
- The Events page needs a friendly **empty state** ("No upcoming events right now. Follow us on Instagram/YouTube for news"), since it may launch with zero events.
- Events disappear from the upcoming list automatically after their end date.
- The Home page's "Next events" section hides itself when there are no upcoming events.

## 6. Frota CODE

**Decision:** **Remove.** `/frota-code/` and `/es/frota-code/` return **410 Gone**. Also remove the link from the footer and menus.

## 7. Programs

**Decision:**
- **Immersion:** keep link as the old website.
- **Youth (Troops and Captains), Connected Woman, Teenage House:** skipped. No pages at launch.

**Consequences:**
- The Programs section launches with **CEAPE** and **Immersion** only. The navigation shows only these two.
- **(derived)** Immersion launches as a short page (intro paragraph plus a link to the external program) until its full content is written. The Program template supports the full version later.
- The Program model and template stay generic, so the skipped programs can be added later without code changes.

## 8. Photos and photo albums

**Decision:** Photo consent for public albums isn't confirmed → **remove photo albums.** Curated selection: **skipped**.

**Consequences:**
- **No Photos section** at launch: no `/fotos/` page, no albums, no lightbox, no nav item.
- `/photo-gallery/` and `/es/photo-gallery/` redirect (301) to the home page of their locale.
- The Album content model is not built for launch.
- **(derived)** Other photos with identifiable people (hero images, CEAPE, events) need a check — see Open questions.

## 9. Leadership, legal details and contacts

**Decision:**
- Naming leaders and showing ACIP's legal details is **approved**.
- Legal details: use them **as currently published** on the site (Privacy Policy / Terms: ACIP as controller).
- Per-church contacts: **later.**

**Consequences:**
- The Give and Contact pages show ACIP's legal details as they appear on the current site. If a registration number/NIF isn't on the current site, it is not added.
- Church detail pages launch with address, service times and directions, but no contact person. The contact field exists in the model but stays empty. Contact goes through the general address `staff@lifeforall-europe.org` and the contact form.
- The CEAPE contacts (as listed in the brief §9) remain, since they are already published.

## 10. Brand assets

**Decision:** Vector logos and brand guidelines are in this Google Drive folder:
https://drive.google.com/drive/folders/1E2I1fPR-WBTSUm0a9Xe3I-4Fc6-w0Ois?usp=drive_link

**Consequences:**
- Claude Code cannot access this folder directly. **Action for the owner:** download the logo files and brand guidelines and place them in `brand/` in the repository before Phase 1 asset work starts.
- If the guidelines conflict with the tokens in brief §6, the guidelines win. Record any change here.

## 11. URL migration (replaces brief §8 table)

Because PT is now the default at the root and EN is dropped, old English URLs redirect to the Portuguese pages. Redirect both trailing-slash and non-trailing-slash forms.

| Old URL | New URL | Code |
|---|---|---|
| `/` | `/` (PT home) | — |
| `/about-us/` | `/sobre-nos/` | 301 |
| `/events/` | `/eventos/` | 301 |
| `/churches/` | `/igrejas/` | 301 |
| `/ceape/` | `/programas/ceape/` | 301 |
| `/offers/` | `/doar/` | 301 |
| `/resources/` | `/recursos/` | 301 |
| `/photo-gallery/` | `/` | 301 |
| `/privacy-policy/` | `/politica-de-privacidade/` | 301 |
| `/terms-of-service/` | `/termos-de-servico/` | 301 |
| `/frota-code/` | — | 410 |
| `/author/ivenyyqszj66/` | — | 410 |
| `/es/` | `/es/` | — |
| `/es/about-us/` | `/es/sobre-nosotros/` | 301 |
| `/es/events/` | `/es/eventos/` | 301 |
| `/es/churches/` | `/es/iglesias/` | 301 |
| `/es/ceape/` | `/es/programas/ceape/` | 301 |
| `/es/offers/` | `/es/donar/` | 301 |
| `/es/resources/` | `/es/recursos/` | 301 |
| `/es/photo-gallery/` | `/es/` | 301 |
| `/es/privacy-policy/` | `/es/politica-de-privacidad/` | 301 |
| `/es/terms-of-service/` | `/es/terminos-de-servicio/` | 301 |
| `/es/frota-code/` | — | 410 |
| `/es/author/ivenyyqszj66/` | — | 410 |
| `/pt/*` | matching page at root | 301 |
| Old sitemaps, feeds, `wp-content/uploads/*` | as in brief §8 | as in brief §8 |

## 12. Resources and Google Drive

**Decision:** Add all Drive folder links **as they are**. The owner will review sharing permissions after the build.

**Consequences:**
- The Resources page links to all 14 Drive folders listed in the brief (§9).
- **Launch blocker:** Drive permissions must be reviewed before go-live (especially "Investors" and "Holyrics files"). This item is on the launch checklist.

## 13. Accounts, hosting and domain

**Decision:**
- GitHub and Cloudflare: the owner connects them when Claude Code asks.
- Domain registrar, DNS and current hosting are all on **Hostinger**. The owner has access; ask when needed.

**Consequences:**
- Claude Code never handles passwords. When an account step is needed, it stops and tells the owner exactly what to do.
- **Before any DNS change:** list every current DNS record on Hostinger, especially email records (MX, SPF, DKIM, DMARC), and check whether `staff@lifeforall-europe.org` is hosted there. Email must keep working throughout the migration.
- Keep the Hostinger hosting plan active for a few weeks after launch. Cancel the hosting only if email doesn't depend on it.

## 14. Brand guidelines override brief §6 (added 2026-11-27, before Phase 1)

Source: `brand/LFAE-Guia-de-Marca.pdf` (v1.0, Nov 2026) and `brand/README.txt`. Per §10, the guidelines win over brief §6. Changes:

| Topic | Brief §6 / Phase 1 request | Brand guidelines (adopted) |
|---|---|---|
| **Fonts** | Inter or Manrope (body/UI) + Archivo expanded (display) | **Outfit** (titles, wordmark, labels: 700 / 600 / 500) · **Source Sans 3** (body: 400, 600, true italic; min 16px on screen) · **Caveat Brush** (accent only: max one short phrase (≤4 words) per page, large, Gold or White on Navy; never body text). All SIL OFL, free; self-hosted WOFF2 subset Latin + Latin-Ext, so §3 (free fonts only) is still met. **Inter/Manrope/Archivo are not used.** |
| Navy | `#153240` | `#153240` (unchanged) |
| Deep navy | `#0D242E` | **Navy Deep `#0C1F28`** |
| Mid navy | `#1F4A5E` (navy-600) | **Navy 700 `#1D4152`** (also the watermark crown colour) |
| Accent | Gold `#C8A24A` (provisional) | **Gold `#E0A93B`** (≤10% of any composition) · **Gold Deep `#8C6418`** for any gold-coloured text/lines on white. **Never Gold text on White** (2.1:1). |
| Neutrals | Ink 900/700/500, line, surface (non-brand greys) | **Slate `#4E6B78`** (secondary text, 5.7:1 on white; also form-control borders) · **Haze `#9DB3BD`** (text on navy 6.2:1; decorative borders only on light) · **Mist `#E9EFF1`** (light section background) · **White `#FFFFFF`**. Body text on light = **Navy** (13.4:1). Non-brand greys dropped. |
| Link colour | `#1F5F7A` | **Navy 700 `#1D4152`, underlined** on light; **White/Haze, underlined** on navy |
| Paper `#FCFCFC` | text on dark | **White `#FFFFFF`** |
| Radius | 10px signature | **12px for cards and buttons**; square corners for full-width banners |
| Headings | uppercase allowed for eyebrows | **Sentence case only** ("Títulos só com maiúscula inicial"). The only spaced capitals are the region label: Outfit Medium 14px, letter-spacing 0.24em ("EUROPE"). |
| Alignment | not specified | **Left-aligned** text; centre only short stacked compositions |
| Graphic device | none | **Watermark crown**: one very large Navy 700 crown on Navy, bleeding off one edge, behind content, never behind the logo; one per view |
| Photos | documentary | Real people, natural light, **darkened with Navy** where text sits on top (people-in-photos consent still open, Q4) |
| Logo | PNG (old site) | **SVG from `brand/Logos`**: `lfae-horizontal-reversed.svg` on navy header/footer (gold "EUROPE"), `lfae-horizontal-navy.svg` on light. Min width 120px (horizontal), 80px (stacked); below 32px use the favicon. Clear space = cap height of "LIFE FOR ALL". Never recolour, rebuild or add effects. |
| Favicon / icons | to be produced | Provided: `brand/Icons/favicon.svg`, `favicon.ico`, `favicon-512.png`, `app-icon.svg` (white crown on rounded navy). PNG sizes and `apple-touch-icon` (180px) are exported from these SVGs at build-tooling time. |

**Functional colours** (error/success for forms) are not in the palette. **(derived)** Not needed in Phase 1; when forms arrive (Phase 4), propose them here before use.

## 15. Phase 1 implementation decisions (added 2026-11-27) — Proposed

Made while building Phase 1; confirm or correct.

1. **Routing:** Astro's built-in i18n routing is not used (it can't localize slugs). One route map (`src/i18n/routes.ts`) + one catch-all route generates every page. Adding EN/DE = config + strings + slugs + content (see README).
2. **Untranslated content:** an entry without a slug in a locale has no page in that locale and is **not listed** there (e.g. a PT-only event doesn't appear on `/es/eventos/`). The switcher on its PT page links to `/es/` and says the page isn't translated.
3. **Past events disappear entirely**, including their detail pages (§5: no archive). This needs a **daily rebuild** once real events exist: free option = Cloudflare Pages deploy hook called by a scheduled GitHub Action (or Cloudflare Cron Trigger). To set up before launch.
4. **Samples:** placeholder entries carry `sample: true`; `HIDE_SAMPLES=true` at build time hides them. Phase 1 has one sample per collection, plus **two** program placeholders (CEAPE and Immersion) because the navigation must show both (§7).
5. **410 Gone:** Cloudflare `_redirects` can only do 301/302/303/307/308. The 301s from §11 are in `public/_redirects`; the 410s (`/frota-code/`, author archive, old `sitemap-N.xml`) need a small Pages Function (free tier: 100k requests/day) — pre-launch task.
6. **Linting:** `eslint-plugin-jsx-a11y` is **not** used: it doesn't support ESLint 10, which `eslint-plugin-astro` requires. Accessibility is enforced by axe tests (zero violations on every route, both locales) plus Lighthouse accessibility = 100.
7. **CI:** GitHub Actions (free minutes) runs lint, type check, build, Playwright/axe and Lighthouse CI on every push/PR.
8. **Header on small screens:** logo at 148px wide below 480px (brand minimum 120px); below 380px the menu button shows the icon only (its accessible name "Menu" is kept).
9. **Language switcher labels:** header shows codes (PT/ES) with full accessible names ("ES — Ver esta página em Español"); mobile menu and footer show full names ("Português", "Español"). No flags.
10. **Home hero without photo** until the people-in-photos question (Open question 4) is answered.
11. **Watermark crown** colour: the guide specifies Navy 700; generated from the official crown master by changing only the fill (`scripts/build-assets.mjs`).
12. **Cloudflare Workers (static assets) instead of Cloudflare Pages** (added after the first deploy): the owner's Cloudflare project was created as a Worker connected to GitHub (Workers Builds, deploy command `npx wrangler deploy`). Same company, same free plan (static asset requests are free and unlimited), and Cloudflare's recommended option for new sites; `_headers`, `_redirects` and nested `404.html` behave as on Pages. `wrangler.toml` now uses `[assets] directory = "./dist"`, `html_handling = "auto-trailing-slash"`, `not_found_handling = "404-page"`. The 410s (item 5) will be a small Worker script in front of the assets instead of a Pages Function. Refines §3 / §13 "Hosting: Cloudflare Pages".

## 16. Phase 2 content decisions (added 2026-11-27) — Decided unless marked Proposed

1. **Spanish Conference 2026** (Madrid, 5–7 Dec 2026) is migrated as a real event (status «coming soon», no registration link yet), because §5 only removes *past* events. It disappears automatically after 7 Dec (requires the daily rebuild, §15.3). *(Owner-approved.)*
2. **Immersion** stays a short page `/programas/imersao/` with a prominent link to the external programme (as the old site); the navigation points to this page. *(Owner-approved.)*
3. **Bible versions:** PT = **Almeida Revista e Corrigida (ARC)**, ES = **Reina-Valera 1960 (RVR1960)**; references written as «— Mateus 24:14 (ARC)». Widely used in Portugal / Spain; short quotations with attribution are allowed by the publishers. Each verse is listed in REVIEW.md for word-for-word checking. *(Owner-approved.)*
4. **CEAPE facility photos** are not in this phase (not in the audit kit); listed in REVIEW.md. *(Owner-approved.)*
5. **Long text is Markdown** (headings, lists, bold, links, quotes) rendered by `src/lib/markdown.ts` with `marked` (MIT, free). Raw HTML in content is ignored; external links get «↗» + screen-reader text automatically. Replaced by Sanity Portable Text later.
6. **Giving methods** are a small collection (`src/content/giving/`) so the treasurer can edit payment details without touching templates.
7. **Images** in content use `astro:assets` (`<Picture>`, AVIF + WebP, responsive widths) with a localized `imageAlt`. Only photos without identifiable people are used until open question 4 is answered (only the COE building photo so far).
8. **Samples never ship:** `sample: true` entries are shown only in `npm run dev` (or with `SHOW_SAMPLES=true`); production builds exclude them, and a test fails if any sample/placeholder text appears in `dist/`.
9. **Register — Proposed:** PT uses the impersonal / «você» register usual on Portuguese institutional sites (no «tu»; gendered forms avoided where possible); ES uses «tú» (as most of the old ES site and Spanish church sites).
10. **Legal pages** were translated without changing their meaning; outdated parts (WordPress cookies, missing request form, processors, dates) are listed in REVIEW.md for ACIP instead of being rewritten.
11. **Resources:** titles kept as published (programme names like «Troops and Captains» and «Teenage House» stay in English; «Connected Woman» shown as «Mulheres Conectadas», its banner name); short descriptions are NEW; «Investors» has no description until its purpose is confirmed.

## 17. Daily rebuild (added 2026-11-27) — Decided

- **What:** a scheduled GitHub Actions workflow (`.github/workflows/daily-deploy.yml`) builds the site and deploys it with `wrangler deploy` every night at 02:10 UTC (after midnight Lisbon, winter and summer), plus a manual «Run workflow» button. This makes past events disappear on time (§5, §15.3).
- **Why this option:** free (≈3 min/day of the 2,000 free GitHub Actions minutes for private repos), no empty commits, same build as Workers Builds, and no extra Cloudflare product. Workers Builds keeps deploying on every push to `main`.
- **Needs (owner, once):** repository secrets `CLOUDFLARE_API_TOKEN` (template «Edit Cloudflare Workers») and `CLOUDFLARE_ACCOUNT_ID` — click-by-click steps in README → Deploy → step 3. Claude Code never sees the token.
- **Deadline:** must be working before **7 Dec 2026** (end of the Spanish Conference).

## 18. Phase 3 page decisions (added 2026-11-27) — Proposed

1. **Functional error colour** `--color-danger: #b3261e` (not in the brand palette) used only for form errors, always with text and an icon/border, never colour alone. Contrast 6.5:1 on white. Proposed until the brand owner confirms.
2. **Filters without JavaScript:** Churches (country) and Resources (type) use radio chips and a generated CSS `:has()` rule; JS only announces the result count. Without `:has()` support all items stay visible.
3. **Calendar file:** each upcoming event has a build-time `.ics` at `/ics/<locale>/<id>.ics` (all-day event). It disappears with the event.
4. **Resources open in a new tab** (Google Drive), announced by visible «↗» and sr-only text — an exception to the same-tab default because users return to the list after opening each file.
5. **Contact form is UI only** until Phase 4 (no submission): a valid form shows a notice with the email address.
6. **Headings hyphenate only long words** (`hyphenate-limit-chars: 10 4 4`), so short words like «Espanha» never split.

## 19. Phase 4: services (added 2026-11-27) — Decided unless marked Proposed

1. **Worker script in front of the assets** (refines §15.5 and §15.12): `worker/index.ts` runs only for the paths in `wrangler.toml` `run_worker_first` — `/api/*` and the old URLs that answer **410 Gone** (`/frota-code/`, `/author/…`, both locales, old `/sitemap-1…5.xml`; the 410 response shows the normal 404 page in the right language). All other requests stay free static-asset requests. Free plan: 100,000 Worker requests/day.
2. **Contact form → Resend** (Proposed until the owner's accounts exist): `POST /api/contact` validates with the same rules as the browser (`src/lib/contact.ts`), checks Cloudflare **Turnstile**, and sends a plain-text email to `staff@lifeforall-europe.org` with the sender as reply-to, through **Resend** (free plan: 3,000 emails/month, 100/day; EU region). Nothing is stored. Reasons: Resend needs only DNS records on `send.` and `resend._domainkey` at Hostinger, so the current mailbox's MX is untouched; Cloudflare Email Routing was ruled out because it requires moving the domain's MX. Spam: Turnstile (free, unlimited; loaded only when someone starts filling in the form, "interaction-only") + honeypot field + same-origin check. No rate-limit binding for now.
3. **Without JavaScript** the form can't pass Turnstile: a `<noscript>` notice gives the email address; a plain post is redirected back to the page.
4. **Analytics: Cloudflare Web Analytics** (confirms §3): beacon script only when the public build variable `PUBLIC_CF_BEACON_TOKEN` is set. Public build variables are set in Workers Builds **and** as GitHub Actions variables (the nightly rebuild builds on GitHub).
5. **Maps:** the Churches page has an inline SVG overview map drawn at build time from Natural Earth (public domain) via `world-atlas` + `d3-geo` + `topojson-client` (ISC, build-only). Church pages have a static street map made once from OpenStreetMap tiles by `scripts/fetch-maps.mjs` (committed in `src/assets/maps/`, ~10 tiles per church, attribution «© OpenStreetMap»). No map request to third parties when visiting the site.
6. **Video:** programmes take an optional `videoUrl` (YouTube). The page shows a click-to-load facade; only after the click is a `youtube-nocookie.com` player loaded. Without a link, the "coming soon" panel stays (`videoPlaceholder`). No video link exists yet for CEAPE (Open: owner to provide one, or decide on the old MP4 files).
7. **Content Security Policy:** Astro's `security.csp` emits a `<meta>` CSP with hashes for every bundled script; allowed third parties: Turnstile, Cloudflare Web Analytics, YouTube player (frame). `style-src` keeps `'unsafe-inline'` for the per-page filter `<style>`. `public/_headers` adds `frame-ancestors 'none'` and `Cross-Origin-Opener-Policy: same-origin`. An e2e test fails on any CSP violation.
8. **Privacy policy** updated for the new site (no own cookies; Cloudflare, Turnstile, Resend, OpenStreetMap, YouTube facade) — **Proposed** until ACIP approves (REVIEW.md); `updatedAt` stays as published until then.
9. **Sanity** moves to Phase 5.

## 20. Owner changes after Phase 4 (added 2026-11-27) — Decided (ES wording Proposed)

1. **Wording** (owner): Doar → **Ofertar** (ES **Ofrendar**); Programas → **Ferramentas** (ES **Herramientas**); «As nossas igrejas» → **«Onde nos encontrar?»** (ES «¿Dónde encontrarnos?»); Cultos → **Reuniões** (ES Reuniones); COE → **CODE (Centro da Obra de Deus na Europa)** (ES «Centro de la Obra de Dios en Europa»), church name «CODE – Torres Vedras»; home heading «Junte-se a nós para desfrutar da palavra profética e levar Cristo por toda a Europa». The ES equivalents are Claude's proposals (REVIEW.md).
2. **URLs follow the wording:** `/ofertar/`, `/es/ofrendar/`, `/ferramentas/…`, `/es/herramientas/…`. Old `/doar/`, `/es/donar/`, `/programas/…`, `/es/programas/…` and the old-site `/ceape/`, `/offers/` redirect with 301 (`public/_redirects`). Route keys stay `give` / `programs`.
3. **Four new churches:** Barcelona, Valência (Xirivella), Braga, Aveiro — addresses and times as given by the owner, no postal codes (not given), coordinates from OpenStreetMap Nominatim (Braga approximate: street only). Order groups churches by country (Spain, Portugal, Germany).
4. **Default event pictures per city** (`artwork` field: valencia, barcelona, madrid, porto, vaihingen, code; otherwise the host church's city): freely licensed Wikimedia Commons photos without identifiable people, downloaded by `scripts/fetch-event-art.mjs`, credited under the picture (author, licence, Wikimedia Commons; CC BY-SA / CC0). Dates and place stay HTML text on a navy shade. **CODE** keeps the brand panel until the CODE logo file is supplied (Open).
5. **«Investidores do Reino»** is the renamed «Investors» resource card (no new page; owner's choice).
6. **CEAPE text:** literal translation of the original English page (same headings and order; scripture ARC / RVR1960).
7. **Home:** the gold «Europe» line above the hero title is removed; mission and vision sit side by side (first two `##` sections of the home text, `splitSections()`).
8. **Texture** on the home hero and the footer (`.surface-textured`): soft navy/gold glows and a faint dot grid, CSS gradients from brand colours at low alpha (new tokens `--texture-*`, `--color-photo-shade`). The footer keeps plain navy behind the logo (the reversed logo has its own navy box).
9. **Animations (CSS only):** headers rise in on load; cards and maps settle into place on scroll (position only, no fading, so contrast never changes; `animation-timeline: view()` where supported); link cards lift on hover. All off under `prefers-reduced-motion`. Tests and screenshots run with reduced motion (final state). New tokens `--dur-enter`, `--motion-distance`, `--motion-stagger`.
10. **Language menu:** the header switcher is a disclosure button («🌐 PT ▾») listing the languages by name, same pattern/script as the header submenus. Mobile menu and footer keep the full inline list.

## 21. Migração para Angular (added 2026-11-27, Phase 0) — Decided unless marked otherwise

Owner's request: migrate the site from Astro to Angular in phases 0–6, one per session, on branch `migracao-angular` (never pushed without a request). Inventory, risks and open questions: `MIGRATION.md`.

1. **Owner's rules for the whole migration:** content (`src/content/**`) and UI strings (`src/i18n/ui/*`) unchanged; same URLs (trailing slash, `404.html`, `es/404.html`); 100 % static, served by the current Worker; `worker/`, `public/_headers`, `public/_redirects` only changed with a need and an explanation; no secrets, no `wrangler deploy`, no remote changes; small commits.
2. **Acceptance:** the Angular build generates the same pages at the same URLs, and the current Playwright suite (e2e, axe zero violations, unit) and Lighthouse CI (performance ≥ 90, accessibility = 100) pass without changing assertions. Only test configuration (build folder, preview server) may change.
3. **Target version: Angular 22.3.0** (latest stable on npm, 2026-11-27); it supports the local Node 26 and the repo's TypeScript 6.0.
4. **Static output with `outputMode: "static"`** and build-time prerendering (`RenderMode.Prerender`); no server at runtime.
5. **Framework-free modules stay where they are:** `src/i18n/{config,routes,utils,ui/*}.ts` and `src/lib/{events,video,contact,ics,markdown,jsonld}.ts` keep their paths and stay free of Astro/Angular imports, because the unit tests and the Worker import them directly.
6. **The final static files are in `dist/`** at the same layout as today (tests read `dist/`, `wrangler.toml` serves `./dist`).
7. **Angular renders the pages at build time only** (owner, 2026-11-28: «o Angular só a gerar as páginas no build, mantendo os scripts pequenos de hoje»). The prerendered HTML ships **without the Angular runtime** (no hydration, no router in the browser); the current small vanilla scripts (menus, filter count, copy, video, contact form) stay the only browser JavaScript, inlined per page with CSP hashes as today. Consequences: risks R1, R2, R4, R7, R9 of `MIGRATION.md` mostly disappear; a post-build step removes Angular's scripts and must be tested.
8. **Test preview server:** `playwright.config.ts` will start `npx wrangler dev --port 4321` instead of `astro preview` (owner: «Sim»), so tests run with the production behaviour (trailing slash, nested 404, 410s).
9. **`public/_headers`:** the long-cache rule for `/_astro/*` is replaced by the path of Angular's hashed files once that path is known (owner: «Sim»). Same caching, new path.
10. **Phases:** no fixed split from the owner («Vamos fazer a migração para Angular e depois continuar a partir daí»); `MIGRATION.md` §5 is the working plan, adjusted as needed, one phase per session with a plan shown before coding.
11. **New dev dependencies (Phase 1, all free, MIT):** `@angular/{core,common,compiler,platform-browser,platform-server,ssr,build,compiler-cli,cli}` 22.3.0, `rxjs` 7, `tslib` 2, `esbuild` 0.28 (bundles the vanilla client scripts). Build tools only: none of them reaches the browser.
12. **Layout during the migration:** Angular workspace = `angular.json` at the root, sources in `angular/src/` (own `angular/tsconfig.json`, type-checked by `ng build` with `strictTemplates`; excluded from `astro check`). `npm run ng:build` = `ng build` → `dist-angular/browser/`, then `scripts/ng-postbuild.mjs` → plain static site in `dist-angular/site/`. The Astro build (`npm run build` → `dist/`) stays the real site until the Angular output replaces it (now planned for when the real templates are done, phases 3–4).
13. **Phase 2 build pipeline** (`npm run ng:build`): `build-assets.mjs` → `build-content.ts` (YAML → validated JSON) → `build-images.ts` → `ng build` → `ng-postbuild.ts`. TypeScript build scripts run through `scripts/run-ts.mjs` (esbuild bundle, then Node). Framework-free modules shared by both builds: `src/lib/contentSchema.ts` (Zod schemas, same fields and help texts), `src/lib/csp.ts` (CSP policy), `src/lib/imagePresets.ts` (widths/formats), `src/lib/eventArtCity.ts`. New dependencies: `zod` 4.6.7 (MIT, already used by Astro, now direct) and `yaml` 2.9.1 (ISC, the parser Astro uses, same options).
14. **Images** keep Astro's rules (AVIF + WebP at the component widths, JPEG/PNG fallback, original size as `src`, width/height) with content-hashed names under **`/_assets/`**; the Angular global CSS also goes to `/_assets/`. When the Angular output replaces `dist/`, `public/_headers` changes `/_astro/*` → `/_assets/*` (same caching; §9).
15. **Build comparison** (`npm run ng:compare`): the two builds must have the same HTML paths, `<html lang>`, identical sitemaps and public files, and the same `.ics` (ignoring `DTSTAMP`). Run both builds on the same day (events expire).
16. **Component styles: Angular's default `Emulated` encapsulation** (phase 3). Astro 7 scopes every compound selector with `[data-astro-cid-…]` (it adds specificity); Angular's `[_ngcontent-…]` does the same, so the cascade is identical. A first try with `ViewEncapsulation.None` changed the cascade (axe: the header «Ofertar» text turned white) and was dropped. Rules: component CSS is copied from the `.astro` file by `scripts/extract-astro-css.mjs` (`:global(x)` → `::ng-deep x`); components whose element receives the parent's scope in Astro (`Button`, `ExternalLink`, which spread `...rest`) are **attribute components** (`<a lfae-button>`, `<a lfae-external-link>`) with `:host(…)` selectors; other host elements (`lfae-*`) are removed by the post-build, so they never carry styles. Component CSS is inlined in each page's `<head>` (CSP allows inline styles); Lighthouse decides in phase 5 whether it moves to `/_assets/`.
17. **Shared parts are compared, not trusted:** `npm run ng:compare` also compares the normalized DOM of `<head>` (SEO tags, JSON-LD), skip link, header, mobile menu and footer of every page between the two builds.
18. **Phase 4 content rules:** Markdown HTML (built by `src/lib/markdown.ts` from the site's own content, raw HTML already dropped) is trusted in one place (`text.ts`) so the sanitizer keeps heading ids and screen-reader text. `Picture` and `SvgAsset` render trusted build-time markup and copy the parent's scope attribute (as Astro's `<Picture>` and SVG imports). The per-page filter `<style>` is inserted after the fieldset at build time. Templates must not add whitespace that Astro's `compressHTML` removes; `ng:compare` checks the rendered text for this.
19. **Component CSS stays inline** in each page's `<head>`: Lighthouse on the Angular output scores performance 100 on all 17 URLs (LCP 0.75–1.5 s), so moving it to `/_assets/` files is not needed (answers the open point of §21.16).
20. **Angular is the build (phase 5):** `npm run build` (`scripts/build.mjs`) = assets → content → images → `ng build` → post-build into **`dist/`**, the folder the tests, Lighthouse and `wrangler deploy` already use (no change to their configuration, Workers Builds or the GitHub workflows). Optional local `.env` loaded with Node's `process.loadEnvFile` (environment wins). The Astro build is `npm run build:astro` → `dist-astro/`, only for `npm run compare`, until phase 6. `public/_headers`: long cache on `/_assets/*` (was `/_astro/*`).
21. **Tooling for Angular:** `npm run check` adds `ngc` on `angular/tsconfig.check.json` (strict templates + client scripts, checked as modules); `precheck` generates the content/image manifests so CI can check before building. `npm run lint` adds **angular-eslint 22.8** (MIT, supports ESLint 10) with the recommended and **template accessibility** rules — a partial replacement for `jsx-a11y` (§15.6).
22. **`npm run dev`:** builds with `SHOW_SAMPLES=true` into `dist-dev/` (never `dist/`) and serves it with `wrangler dev` on http://localhost:4321; no live reload (the pages exist only after the build).
23. **Astro removed (phase 6):** Astro code, packages and the comparison tools are deleted (last Astro version: commit `20401a7`). The root `tsconfig.json` keeps Astro's `strictest` options written out (no deprecated `baseUrl`). Superseded by the migration: §15.1 (routing via `[...path].astro` → `angular/src/app/site-paths.ts` + `page.ts`, same route map), §15.4/§16.8 samples (`npm run dev` → §21.22), §16.5 (Markdown → same `marked` module, trusted once in `text.ts`, §21.18), §16.7 (`astro:assets` → `scripts/build-images.ts`, §21.14), §19.7 (Astro `security.csp` → same policy in `src/lib/csp.ts`, hashes added by the post-build, §21.13).

---

## Launch scope summary

**In:** Home · About (+ What we believe) · Churches (directory + 5 detail pages, no contact persons) · Events (framework, empty state, no past events) · Programs (CEAPE, Immersion short page) · Resources (Drive links) · Give · Contact (form + general email) · Privacy Policy · Terms · 404. All in PT and ES.

**Out (for now):** English, German, photo albums, Youth / Connected Woman / Teenage House pages, past-events archive, per-church contacts, search, members area.

---

## Open questions (still to answer)

1. ~~**Fonts:** Are there existing webfont licenses for Helixa or Portico?~~ **Resolved by §14:** the brand kit specifies Outfit, Source Sans 3 and Caveat Brush (all OFL).
2. **English:** Is dropping English at launch intended (old EN URLs → PT)? Does any audience (international visitors, partner organizations) still need EN soon?
3. **Google Forms:** keep for registrations, or replace? Not blocking (see §4).
4. **People in photos:** Can photos of identifiable people, including minors, be used in hero images and on the CEAPE page? Or should launch use photos of places, buildings and crowds from a distance only?
5. **Portuguese review:** Who will review the PT translation, and the ES corrections?
6. **Immersion:** Who will write the full content, and when?
7. **Old media links:** Are old `wp-content/uploads` image/video URLs used in social posts, QR codes or printed materials?
8. **Privacy Policy:** Who at ACIP approves the updated policy (new processors: Cloudflare, Sanity, form service)?
9. **Recurring giving and donation receipts:** later, or not at all?
