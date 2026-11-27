# CLAUDE.md: Life for All Europe website

Rebuild of lifeforall-europe.org. **Spec:** `docs/audit/REBUILD-BRIEF.md` (+ `docs/audit/*`). **`DECISIONS.md` overrides the brief** wherever they differ. Brand assets live in `brand/`; where brand guidelines conflict with brief §6 tokens, the guidelines win and the change is recorded in `DECISIONS.md`.

- **Talk to the owner in Portuguese** (European Portuguese).
- **Code, comments, identifiers, file names and commit messages in English.**

## Workflow

- **One phase per session.** Start a session by reading `PROGRESS.md`, `DECISIONS.md` and the relevant brief sections. Before coding, show a plan and wait for approval.
- **End every session by updating `PROGRESS.md`**: what's done, what's verified (commands run and results), what's not done, and what the next phase needs.
- New decisions go into `DECISIONS.md` (with status Decided / Proposed / Open), never only in chat.
- Never ask for passwords, tokens or API keys in chat. When a step needs the owner's GitHub or Cloudflare account, stop and give exact click-by-click instructions.
- "Done" means: `npm run build`, `npm run lint`, `npm run check` and `npm test` all pass.

## Stack

- **Astro** (latest stable), **TypeScript strict** (`astro/tsconfigs/strictest`), static output.
- **No UI framework** (React/Vue/Svelte/etc.). Use `.astro` components and a small, typed vanilla `<script>` only where interaction is truly needed (mobile menu, language switcher). If a framework ever seems necessary, record the reason in `DECISIONS.md` first.
- Content: **Astro content collections** with Zod schemas, shaped so a **Sanity** loader can replace the file loader later (see "Content").
- Hosting: **Cloudflare Workers with static assets** (static `dist/`; DECISIONS §15.12). A small Worker script (`worker/`) runs only for `/api/*` and the 410 URLs listed in `run_worker_first` (DECISIONS §19). Config in `wrangler.toml` / `public/_headers` / `public/_redirects`. Deploys on push to `main` (Workers Builds: `npm run build` then `npx wrangler deploy`). Check Cloudflare behaviour locally with `npx wrangler dev` after a build.
- Tooling: Prettier, ESLint (`eslint-plugin-astro`, `typescript-eslint`; `jsx-a11y` not compatible with ESLint 10 — see DECISIONS §15.6), Playwright + `@axe-core/playwright`, Lighthouse CI (`@lhci/cli`, run through `scripts/lhci.mjs`).
- Local tooling on the owner's Windows machine: portable Node and MinGit in `%LOCALAPPDATA%\Programs` (on the user PATH). Chromium can only be started through Playwright there (chrome-launcher fails with `spawn UNKNOWN`), which is why `scripts/lhci.mjs` exists.
- **Free tiers only.** No paid service, font, plugin or plan. Any new dependency or service must have a free tier that covers the site; note it in `DECISIONS.md`.

## Folder structure

```
src/
  components/
    global/        Header, MobileMenu, LanguageSwitcher, Footer, SkipLink, SeoHead
    ui/            Button, Card variants, Badge, Container, Section… (presentational)
    sections/      Page-level blocks (Hero, CtaBand, EmptyState…)
  layouts/         BaseLayout.astro (html/head/body, header/footer, <main id="main">)
  i18n/
    config.ts      Locales (pt default, es), locale metadata (label, lang, hreflang, dir)
    routes.ts      Route map: routeKey → localized path per locale (single source of truth)
    ui/pt.ts, ui/es.ts   UI strings (typed: es must satisfy the pt key set)
    utils.ts       t(), localizePath(), alternates(), getLocaleFromUrl()
  content/
    events/ churches/ programs/ resources/ pages/   (one file per entry, per locale fields inside)
  content.config.ts   Collection schemas
  pages/           [...path].astro (every page, from the route map) + 404.astro, es/404.astro
  templates/       One template per page type (Home, ContentPage, Churches, ChurchDetail, Events,
                   EventDetail, Programs, ProgramDetail, Resources, Give, Contact, NotFound)
  assets/brand/    GENERATED from brand/ by scripts/build-assets.mjs (git-ignored)
  assets/maps/     Church street maps (committed; made by scripts/fetch-maps.mjs)
  assets/images/events/  Default event pictures per city + credits.json (scripts/fetch-event-art.mjs)
  styles/
    tokens.css     ALL design tokens (custom properties)
    fonts.css      @font-face (self-hosted WOFF2)
    base.css       reset, base typography, focus, reduced motion
  lib/             Pure helpers (dates, event status, JSON-LD builders)
public/
  fonts/           *.woff2 (subset Latin + Latin-Ext)
  favicon.svg, favicon-*.png, apple-touch-icon.png, site.webmanifest
  _headers, _redirects
worker/            Worker script: /api/contact (Turnstile + Resend) and 410 Gone (DECISIONS §19)
scripts/           build-assets.mjs (brand → site assets, runs before dev/build/check),
                   fetch-maps.mjs (OSM street maps, run by hand),
                   fetch-event-art.mjs (Commons event pictures, run by hand),
                   postbuild.mjs (es/404.html), lhci.mjs (Lighthouse via Playwright Chromium)
tests/
  e2e/             Playwright specs (axe + structure on every sitemap URL, i18n/switcher, menus)
  unit/            Pure-function tests (route map, strings, event dates) — run by Playwright
brand/             Owner-supplied logos and guidelines (read-only source)
docs/audit/        Site audit (read-only reference)
```

## Naming

- Components: `PascalCase.astro`. Helpers/modules: `camelCase.ts`. CSS files: `kebab-case.css`.
- Content entry files: `kebab-case` stable IDs (e.g. `church-madrid.md`), **not** localized (the ID is shared across locales; slugs are localized fields).
- Route keys: `camelCase` (`about`, `beliefs`, `churchDetail`, `programCeape`).
- CSS custom properties: `--color-*`, `--font-*`, `--text-*`, `--leading-*`, `--weight-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--dur-*`, `--ease-*`, `--z-*`, `--bp-*` (breakpoints are documented; media queries use the same values).
- CSS classes: component-scoped Astro styles; no global utility framework.

## i18n rules

- Locales: **`pt` (default, at `/`)** and **`es` (at `/es/`)**. No English at launch. Adding `en`/`de` must only require: a locale entry in `config.ts`, a `ui/<locale>.ts` file, slugs in `routes.ts`, and translated content fields — **no route or component restructuring**.
- **Every user-facing string is localized**: UI text via `t()`; content via per-locale fields. This includes alt text, aria-labels, `<title>`, meta descriptions, button text, form labels, error/empty states and 404.
- **No hard-coded paths in components.** Always build links with `localizePath(routeKey, locale, params)`.
- **No text in images.** Event names, dates, program names, etc. are HTML text. Images are either decorative (`alt=""`) or have a localized `alt`.
- The language switcher links to **the same page** in the other locale (via the route map). If that page has no translation, it links to the other locale's home and says so (visible text + `aria`), never to a 404.
- Each page sets `<html lang>`, a self-canonical, `hreflang` for every available translation, and `x-default` → `pt`.
- Language names in the switcher are text in their own language ("Português", "Español"), with `lang` and `hreflang` attributes. No flags.
- Portuguese is European Portuguese (pt-PT).

## Accessibility rules (WCAG 2.2 AA, non-negotiable)

- Every page: one `<h1>`, logical heading order, landmarks (`header`, `nav` with `aria-label`, `main#main`, `footer`), working skip link as first focusable element.
- **Interactive targets ≥ 44×44 CSS px** (links in running text excepted).
- **Visible focus** on every interactive element via `:focus-visible` using `--focus-ring` (separate ring for dark backgrounds). Never remove outlines without a replacement.
- Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI boundaries). Check new color pairs before use.
- Icon-only controls need an accessible name; decorative icons/images get `aria-hidden="true"` / `alt=""`.
- Mobile menu: a real `<dialog>`-pattern with focus trap, `Esc` to close, focus returned to the toggle, `aria-expanded` and `aria-controls` on the toggle.
- Respect `prefers-reduced-motion` (global rule in `base.css`); no autoplaying media; no content conveyed by color alone.
- Links that open external sites say so (visually or via sr-only text) and use `rel="noopener"`.
- Axe smoke tests must pass with **zero violations** on every route in both locales.

## Design-token rule

- **No raw colors, font sizes, spacing, radii, shadows, durations or z-indexes outside `src/styles/tokens.css`.** Components use `var(--token)` only. Exceptions: `0`, `100%`, `1px` hairlines, `auto`, and values derived with `calc()` from tokens.
- New visual needs → add or adjust a token in `tokens.css` first (and note brand-driven changes in `DECISIONS.md`).
- Campaign/event colors may appear only inside event artwork, never as UI tokens.
- Fonts: self-hosted WOFF2 only (no Google Fonts CDN, no external font requests), subset Latin + Latin-Ext, `font-display: swap`, preload max 2 files. Brand fonts (DECISIONS §14): **Outfit** for headings/labels, **Source Sans 3** for body, **Caveat Brush** for at most one short accent phrase per page.
- Brand rules (DECISIONS §14): sentence-case headings, left-aligned text, never Gold text on White (use Gold Deep), Gold ≤10% of a view, logo only from `brand/Logos/*.svg` (never recoloured or rebuilt), 12px radius on cards/buttons.

## Content rules

- Collections: **Event, Church, Program, Resource, Page** (no Album).
- Localized fields are objects keyed by locale (`title: { pt, es }`); `pt` is required, other locales optional (a missing locale = "not translated yet").
- Keep **required fields minimal**; every field gets a `.describe()` written for non-technical volunteers.
- Sample entries are marked `sample: true`; they appear only in `npm run dev` (or with `SHOW_SAMPLES=true`) and never in production builds (enforced by `tests/e2e/content.spec.ts`).
- Long text fields are **Markdown** (rendered by `src/lib/markdown.ts`; raw HTML ignored). Payment methods live in `src/content/giving/`. Content images live in `src/assets/images/` and go through `astro:assets` with a localized `imageAlt`; no photos of identifiable people until DECISIONS open question 4 is answered.
- Every text written without a source is listed as NEW in `REVIEW.md`; never invent facts, dates, names or numbers. PT is pt-PT, ES is es-ES; scripture: ARC (PT) and RVR1960 (ES) — DECISIONS §16.
- Events: `status` (`open` / `coming-soon` / `closed`), generic `registrationUrl`, `startDate`/`endDate`; events after their end date are **excluded automatically at build time** (rebuild daily to keep it current).

## Performance

- Ship zero JS by default; a page's JS must be justified. Images through `astro:assets` (AVIF/WebP, explicit dimensions, lazy below the fold).
- Lighthouse CI budget: **performance ≥ 90, accessibility = 100** (placeholders; tighten later).

## Commands (Windows PowerShell)

```
npm run dev        # local dev server
npm run build      # production build to dist/
npm run preview    # serve dist/
npm run check      # astro check (types)
npm run lint       # eslint + prettier --check
npm run format     # prettier --write
npm test           # playwright (routes + axe) against preview build
npm run lhci       # lighthouse CI against dist/
```
