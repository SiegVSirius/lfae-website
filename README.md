# Life for All Europe: website

New site for [lifeforall-europe.org](https://lifeforall-europe.org): Angular, rendered to static pages at build time (no Angular JavaScript in the browser), Portuguese at `/`, Spanish at `/es/`, hosted on Cloudflare Workers with static assets (free plan). The migration from Astro is described in [`MIGRATION.md`](MIGRATION.md); the old Astro build is kept as `npm run build:astro` until it is removed.

- **Spec:** [`docs/audit/REBUILD-BRIEF.md`](docs/audit/REBUILD-BRIEF.md). **Decisions (override the brief):** [`DECISIONS.md`](DECISIONS.md)
- **Conventions for contributors and Claude Code:** [`CLAUDE.md`](CLAUDE.md). **Status:** [`PROGRESS.md`](PROGRESS.md)
- **Brand kit:** [`brand/`](brand/) (source of logos, icons, fonts; guide in `LFAE-Guia-de-Marca.pdf`)

## Requirements

- **Node.js 22 or newer** (the project pins 26 in `.nvmrc`) and **Git**.
- Windows, macOS or Linux. Commands below are for PowerShell but work the same in any shell.

## Run locally

```powershell
npm install
```

```powershell
npx playwright install chromium
```

```powershell
npm run dev
```

Open http://localhost:4321. `npm run dev` builds the whole site **with the sample entries** into `dist-dev/` and serves it with `wrangler dev` (the production Worker and asset rules). There is no live reload: after changing content or code, stop it (Ctrl+C) and run it again. Every build first regenerates logos, favicons, the social image and fonts from `brand/` (`scripts/build-assets.mjs`); those generated files are not committed.

| Command               | What it does                                                                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`         | Build with samples into `dist-dev/` and serve it at http://localhost:4321                                                                                                        |
| `npm run build`       | Production build into `dist/`: content (YAML → validated JSON), images, Angular prerender, post-build (no Angular JS, inline scripts + CSP, 404 pages, sitemaps, `.ics`)         |
| `npm run preview`     | Serves `dist/` at http://localhost:4321 with `wrangler dev`                                                                                                                      |
| `npm run check`       | Type checks: Angular app with strict templates, client scripts, Astro                                                                                                            |
| `npm run lint`        | ESLint (incl. angular-eslint accessibility rules for templates) + Prettier check (`npm run format` fixes formatting)                                                             |
| `npm test`            | Playwright against `dist/` served by `wrangler dev`: every route in PT and ES, axe (zero violations), language switcher, menus, 404s, unit tests. **Run `npm run build` first.** |
| `npm run lhci`        | Lighthouse CI on one page per template (budget: performance ≥ 90, accessibility = 100)                                                                                           |
| `npm run build:astro` | Old Astro build into `dist-astro/` (migration only)                                                                                                                              |
| `npm run compare`     | Compares `dist-astro/` and `dist/` (paths, markup, text, sitemaps, `.ics`, public files)                                                                                         |

Build variables (`SITE_URL`, `SHOW_SAMPLES`, `PUBLIC_CF_BEACON_TOKEN`, `PUBLIC_TURNSTILE_SITE_KEY`) come from the environment or from an optional local `.env` (see `.env.example`); the environment wins.

"Done" for any change = `build`, `lint`, `check` and `test` all pass. GitHub Actions runs all of them (plus Lighthouse) on every push and pull request: [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## How the site is organised

- **Routes:** one route map, [`src/i18n/routes.ts`](src/i18n/routes.ts), lists every page and its slug per language. All pages are prerendered by Angular ([`angular/src/app/`](angular/src/app/): `site-paths.ts` lists them, `page.ts` picks the template) from that map and the content.
- **Texts in the interface** (menus, buttons, labels): [`src/i18n/ui/pt.ts`](src/i18n/ui/pt.ts) and [`es.ts`](src/i18n/ui/es.ts).
- **Content** (events, churches, programs, resources, editable pages): YAML files in [`src/content/`](src/content/). Schemas with help text: [`src/lib/contentSchema.ts`](src/lib/contentSchema.ts). Will be replaced by Sanity later. Entries marked `sample: true` are placeholders, shown only by `npm run dev` (or a build with `SHOW_SAMPLES=true`).
- **Design tokens:** [`src/styles/tokens.css`](src/styles/tokens.css) is the only place colours, sizes and spacing are defined.
- **Events:** past events (after `endDate`) disappear at build time, so the site must be **rebuilt daily** once real events exist (see PROGRESS.md).

### Adding a language later (e.g. English)

1. `src/i18n/config.ts`: add `'en'` to `locales` and its entry in `localeMeta` (prefix `en`).
2. Add `src/i18n/ui/en.ts` (the type system lists any missing keys).
3. `src/i18n/routes.ts`: add `en:` slugs to each route.
4. `src/lib/contentSchema.ts`: add `en: schema.optional()` in `localized()`, then translate content.

No templates or components change. Pages without an English translation simply aren't generated in English, and the switcher falls back to the English home page.

## Deploy (Cloudflare Workers, static assets)

The site is static (`dist/`), served by a Cloudflare Worker with static assets (free plan — see [`wrangler.toml`](wrangler.toml)). A small Worker script ([`worker/`](worker/index.ts)) runs only for `/api/contact` (contact form) and the old URLs that answer 410 Gone; everything else is served straight from `dist/`. `_headers`, `_redirects` and per-locale `404.html` work as on Pages. Production deploys happen automatically when `main` changes on GitHub (Workers Builds). **These steps need the owner's accounts — Claude Code never handles passwords or tokens.**

### 1. Code on GitHub ✅

Repository: https://github.com/SiegVSirius/lfae-website (`origin`, branch `main`). Git authenticates through the Git Credential Manager bundled with Git for Windows/MinGit: the first push opens a browser sign-in, and Windows stores the credential (never shared in chat).

### 2. Cloudflare Worker connected to GitHub ✅ (owner)

Created in the dashboard: **Workers & Pages** → **Create** → **Import a repository** → `SiegVSirius/lfae-website`. Settings (project → **Settings** → **Build**):

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (reads `wrangler.toml`; the Worker name there, `lfae-website`, must match the Worker's name in the dashboard)
- Node version: from `.nvmrc` (26)

The site is served at `https://lfae-website.<account>.workers.dev` (all `*.workers.dev` URLs send `X-Robots-Tag: noindex`, see `public/_headers`).

Local check of the Cloudflare behaviour (redirects, headers, 404s, 410s, `/api/contact`): `npm run build`, then `npm run preview` (open `http://localhost:4321`). Without the secrets from step 5 the form answers «not active yet».

Test the deployed site with the same e2e/axe suite (build the same commit first; the route list comes from `dist/`):

```powershell
$env:PLAYWRIGHT_BASE_URL='https://lfae-website.jvcm1598.workers.dev'; npx playwright test --project=desktop --project=mobile
```

### 3. Daily rebuild (owner, once)

Past events disappear only when the site is rebuilt, so [`.github/workflows/daily-deploy.yml`](.github/workflows/daily-deploy.yml) rebuilds and deploys every night (02:10 UTC, i.e. after midnight in Lisbon). It needs a Cloudflare API token and the account ID as GitHub secrets:

1. **Create the token:** https://dash.cloudflare.com → top-right profile icon → **My Profile** → **API Tokens** → **Create Token** → template **Edit Cloudflare Workers** → **Use template**. Under _Account Resources_ choose **Include → your account**; under _Zone Resources_ choose **Include → All zones** → **Continue to summary** → **Create Token**. Copy the token (it's shown only once). Don't paste it anywhere else.
2. **Find the account ID:** dashboard home → **Workers & Pages** → the **Account ID** is in the right-hand column (copy icon).
3. **Add both to GitHub:** https://github.com/SiegVSirius/lfae-website → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - Name `CLOUDFLARE_API_TOKEN`, value: the token
   - Name `CLOUDFLARE_ACCOUNT_ID`, value: the account ID
4. **Test it:** repository → **Actions** → **Daily deploy** → **Run workflow** → **Run workflow**. The run should end green in about 3 minutes.

Cost: about 3 minutes of GitHub Actions per day (free plan includes 2,000 min/month for private repositories). Pushes to `main` still deploy through Workers Builds as before.

### 5. Contact form and analytics (owner, once)

The form sends through the Worker → **Resend** (free: 3,000 emails/month, 100/day) to `staff@lifeforall-europe.org`, protected by **Cloudflare Turnstile** (free). Until these steps are done, the form shows «envio ainda não está ativo» with the email address. Analytics is **Cloudflare Web Analytics** (free, cookieless). Never paste keys or tokens in chat or in files.

**a) Turnstile (spam protection)**

1. https://dash.cloudflare.com → left menu **Turnstile** → **Add widget**.
2. Widget name: `lfae-website`. **Hostnames:** add `lfae-website.jvcm1598.workers.dev` (and later `lifeforall-europe.org` and `www.lifeforall-europe.org`). **Widget mode:** **Managed** (most visitors never see it; a few get a checkbox). **Pre-clearance:** No. → **Create**.
3. Keep that page open: it shows a **Site Key** (public) and a **Secret Key**.

**b) Resend (sending the emails)**

1. https://resend.com → **Sign up** (free plan) with the email you want to manage it from.
2. **Domains** → **Add Domain** → `lifeforall-europe.org`, **Region:** `eu-west-1 (Ireland)` → **Add**.
3. Resend lists DNS records (TXT `resend._domainkey`, MX and TXT on `send`). Add **exactly those** at **Hostinger** (hPanel → **Domains** → `lifeforall-europe.org` → **DNS / Nameservers** → **Add record**). They only touch the `send` and `resend._domainkey` names: the existing MX of `staff@` stays as it is. Back in Resend → **Verify DNS Records** (can take up to a few hours).
4. **API Keys** → **Create API Key** → name `lfae-website`, permission **Sending access**, domain `lifeforall-europe.org` → **Add**. Copy the key (shown once).

**c) Secrets in the Worker** (the form's private keys)

1. Cloudflare → **Workers & Pages** → `lfae-website` → **Settings** → **Variables and Secrets** → **Add**.
2. Type **Secret**, name `TURNSTILE_SECRET_KEY`, value: the Turnstile **Secret Key** → **Deploy**.
3. Again **Add** → type **Secret**, name `RESEND_API_KEY`, value: the Resend API key → **Deploy**.

**d) Web Analytics**

1. Cloudflare → left menu **Analytics & Logs** → **Web Analytics** → **Add a site** → hostname `lfae-website.jvcm1598.workers.dev` (later the real domain) → **Done**.
2. Choose the **JS snippet** option and copy only the value of `"token"` from the snippet.

**e) Public build variables** (in two places, so the nightly rebuild uses them too)

1. Cloudflare → `lfae-website` → **Settings** → **Build** → **Variables and secrets** → **Add**: `PUBLIC_TURNSTILE_SITE_KEY` = the Turnstile **Site Key**; `PUBLIC_CF_BEACON_TOKEN` = the analytics token → **Save**.
2. GitHub → repository → **Settings** → **Secrets and variables** → **Actions** → tab **Variables** → **New repository variable**: the same two names and values.
3. Cloudflare → `lfae-website` → **Deployments** → **Retry deployment** on the latest build (or push any commit).
4. **Test:** open `/contacto/` on the site, send a test message, and check that it arrives at `staff@`. Tell Claude Code the result (not the keys).

### 6. Static maps

Church street maps are images built once from OpenStreetMap tiles and committed (`src/assets/maps/`). After adding a church or changing an address: `node scripts/fetch-maps.mjs` (new churches) or `node scripts/fetch-maps.mjs --force` (all). The Churches overview map is drawn at build time from the coordinates; nothing to do.

### 7. Custom domain (later, before launch — owner + Claude Code)

**Do not change DNS yet.** DECISIONS §13: first list every DNS record on Hostinger (especially MX/SPF/DKIM/DMARC for `staff@lifeforall-europe.org`) so email keeps working. Domain cut-over is a pre-launch phase with its own checklist.

## Brand and licences

- Logos, crown, icons: `brand/` (owner-supplied; never recolour or rebuild — see the guide).
- Fonts: Outfit, Source Sans 3, Caveat Brush — SIL Open Font License (`public/fonts/*-OFL.txt` after build; originals in `brand/Fonts/`).
