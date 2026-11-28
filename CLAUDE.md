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

- **Angular** (latest stable, 22.x), used **only at build time** (DECISIONS §21): `outputMode: "static"` prerenders every page, then `scripts/ng-postbuild.ts` removes all Angular JavaScript. **No Angular runtime, hydration or router in the browser.** The site was built with Astro until the migration (MIGRATION.md; last Astro version: commit `20401a7`) — comments saying "as Astro" explain why some markup looks the way it does.
- **Browser JavaScript = small, typed vanilla scripts** in `angular/src/client/*.ts`, only where interaction is truly needed (menus, filter count, copy, video facade, contact form). The post-build bundles each with esbuild and inlines it as `<script type="module">` **only on pages that contain its marker attribute**, with its hash in the page's CSP `<meta>` (`src/lib/csp.ts`). No other UI framework; if one ever seems necessary, record the reason in `DECISIONS.md` first.
- **TypeScript strict** everywhere: `angular/tsconfig.json` (+ `strictTemplates`) for the app, root `tsconfig.json` (the old `strictest` options) for `src/`, `scripts/`, `tests/`, `worker/`.
- Content: YAML in `src/content/` validated by the Zod schemas in `src/lib/contentSchema.ts` (`scripts/build-content.ts` → `angular/src/generated/content.json`, build time only), shaped so a **Sanity** source can replace the files later (see "Content").
- Hosting: **Cloudflare Workers with static assets** (static `dist/`; DECISIONS §15.12). A small Worker script (`worker/`) runs only for `/api/*` and the 410 URLs listed in `run_worker_first` (DECISIONS §19). Config in `wrangler.toml` / `public/_headers` / `public/_redirects`. Deploys on push to `main` (Workers Builds: `npm run build` then `npx wrangler deploy`). Check Cloudflare behaviour locally with `npm run preview` (`wrangler dev`) after a build.
- Tooling: Prettier, ESLint (`typescript-eslint`, **`angular-eslint` with template accessibility rules**; `jsx-a11y` not compatible with ESLint 10 — DECISIONS §15.6, §21.21), Playwright + `@axe-core/playwright` (tests run against `dist/` served by `wrangler dev`), Lighthouse CI (`@lhci/cli`, run through `scripts/lhci.mjs`).
- Local tooling on the owner's Windows machine: portable Node and MinGit in `%LOCALAPPDATA%\Programs` (on the user PATH). Chromium can only be started through Playwright there (chrome-launcher fails with `spawn UNKNOWN`), which is why `scripts/lhci.mjs` exists.
- **Free tiers only.** No paid service, font, plugin or plan. Any new dependency or service must have a free tier that covers the site; note it in `DECISIONS.md`.

## Folder structure

```
angular.json       Angular workspace (outputMode static, global styles from src/styles, .svg as text)
angular/
  tsconfig.json, tsconfig.check.json   App types (strict templates); check = + client scripts
  src/
    index.html     Static <head> parts (favicons, manifest, 2 font preloads, theme colour)
    main.ts, main.server.ts   Browser entry (its output is removed) / prerender entry
    types.d.ts     *.svg as text
    app/
      app.routes.ts, app.routes.server.ts   '' + '**' routes, all prerendered
      site-paths.ts  Every page to prerender (route map + content; same order as before)
      content.ts     Content access (generated JSON; locale, order, upcoming events)
      page.ts        Layout + the template of the page; page-meta.ts + seo.ts = <head> SEO/JSON-LD
      components/    layout, header, mobile-menu, language-switcher, footer, button (a[lfae-button]),
                     external-link (a[lfae-external-link]), icon, svg-asset, picture, basics
                     (PageHeader, SectionHeader, EmptyState, Badge, Breadcrumbs, CardGrid), card,
                     cards (Church/Event/ProgramCard), text (Prose, Faq), media (ContentImage,
                     MapPlaceholder, StreetMap, EventArt), churches-map, interactive (FilterGroup,
                     CopyButton, Video, ContactForm); one .css per component
      templates/     simple (NotFound, ContentPage, Programs, ProgramDetail), places (Churches,
                     ChurchDetail, Events, EventDetail), others (Resources, Give, Contact, Home)
    client/        Vanilla browser scripts: nav, mobile-menu, filter, copy, video, contact-form
    generated/     content.json, images.json (GENERATED at build, git-ignored)
src/               Framework-free source shared by the build, the tests and the Worker
  i18n/
    config.ts      Locales (pt default, es), locale metadata (label, lang, hreflang, dir)
    routes.ts      Route map: routeKey → localized path per locale (single source of truth)
    ui/pt.ts, ui/es.ts   UI strings (typed: es must satisfy the pt key set)
    utils.ts       t(), localizePath(), alternates(), switcherLinks()
  content/
    events/ churches/ programs/ resources/ giving/ pages/   (one YAML per entry, per-locale fields)
  assets/brand/    GENERATED from brand/ by scripts/build-assets.mjs (git-ignored)
  assets/maps/     Church street maps (committed; made by scripts/fetch-maps.mjs)
  assets/images/events/  Default event pictures per city + credits.json (scripts/fetch-event-art.mjs)
  styles/
    tokens.css     ALL design tokens (custom properties)
    fonts.css      @font-face (self-hosted WOFF2)
    base.css       reset, base typography, focus, reduced motion
  lib/             Pure helpers: contentSchema (Zod), markdown, events, ics, jsonld, navigation,
                   churches, contact, csp, imagePresets, eventArtCity, video, site
public/
  fonts/           *.woff2 (subset Latin + Latin-Ext)
  favicon.svg, favicon-*.png, apple-touch-icon.png, site.webmanifest
  _headers, _redirects
worker/            Worker script: /api/contact (Turnstile + Resend) and 410 Gone (DECISIONS §19)
scripts/           build.mjs (the build), dev.mjs, build-assets.mjs (brand → site assets),
                   build-content.ts (YAML → validated JSON), build-images.ts (AVIF/WebP/fallback),
                   ng-postbuild.ts (strip Angular, inline scripts + CSP, 404s, sitemaps, .ics → dist/),
                   run-ts.mjs (runs the .ts scripts), fetch-maps.mjs / fetch-event-art.mjs (by hand),
                   lhci.mjs (Lighthouse via Playwright Chromium), screenshots.mjs
tests/
  e2e/             Playwright specs (axe + structure on every sitemap URL, i18n/switcher, menus)
  unit/            Pure-function tests (route map, strings, event dates) — run by Playwright
brand/             Owner-supplied logos and guidelines (read-only source)
docs/audit/        Site audit (read-only reference)
```

## Naming

- Angular files: `kebab-case.ts` / `kebab-case.css`; component classes `PascalCase`; selectors `lfae-*` (element) or `a[lfae-*]` (attribute). Helpers/modules in `src/`: `camelCase.ts`. CSS files: `kebab-case.css`.
- Content entry files: `kebab-case` stable IDs (e.g. `church-madrid.md`), **not** localized (the ID is shared across locales; slugs are localized fields).
- Route keys: `camelCase` (`about`, `beliefs`, `churchDetail`, `programCeape`).
- CSS custom properties: `--color-*`, `--font-*`, `--text-*`, `--leading-*`, `--weight-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--dur-*`, `--ease-*`, `--z-*`, `--bp-*` (breakpoints are documented; media queries use the same values).
- CSS classes: BEM-style classes in **component-scoped CSS** (Angular's default `Emulated` encapsulation, which scopes like Astro did — DECISIONS §21.16); no global utility framework. Use `::ng-deep` only to style elements of child components or Markdown HTML (as Astro's `:global()`); `:host(…)` only in attribute components (`<a lfae-button>`), because other host elements (`lfae-*`) are removed from the HTML by the post-build.
- **Markup is whitespace-exact:** don't add spaces between inline elements that the design doesn't have (e.g. `privacidade.*`, `YouTube↗`); prettier may move `@if` blocks onto new lines and add a space — use `<!-- prettier-ignore -->` there (see `card.ts`).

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
- Long text fields are **Markdown** (rendered by `src/lib/markdown.ts`; raw HTML ignored). Payment methods live in `src/content/giving/`. Content images live in `src/assets/images/` and go through the image build (`scripts/build-images.ts` → `<lfae-picture>`) with a localized `imageAlt`; no photos of identifiable people until DECISIONS open question 4 is answered.
- Every text written without a source is listed as NEW in `REVIEW.md`; never invent facts, dates, names or numbers. PT is pt-PT, ES is es-ES; scripture: ARC (PT) and RVR1960 (ES) — DECISIONS §16.
- Events: `status` (`open` / `coming-soon` / `closed`), generic `registrationUrl`, `startDate`/`endDate`; events after their end date are **excluded automatically at build time** (rebuild daily to keep it current).

## Performance

- Ship zero JS by default; a page's JS must be justified (only the inlined vanilla scripts; the post-build fails if any other script or inline event handler reaches `dist/`). Images through the image build (AVIF/WebP, explicit dimensions, lazy below the fold).
- Lighthouse CI budget: **performance ≥ 90, accessibility = 100** (placeholders; tighten later).

## Commands (Windows PowerShell)

```
npm run dev        # build with samples into dist-dev/ + wrangler dev on :4321 (no live reload)
npm run build      # production build to dist/ (content → images → ng build → post-build)
npm run preview    # serve dist/ with wrangler dev on :4321
npm run check      # tsc (src, scripts, tests, worker) + ngc (Angular, strict templates)
npm run lint       # eslint (incl. angular-eslint template a11y) + prettier --check
npm run format     # prettier --write
npm test           # playwright (routes + axe) against dist/ served by wrangler dev
npm run lhci       # lighthouse CI against dist/
npm run screenshots -- <outDir> --all   # full-page screenshots of every page (after a build)
```
