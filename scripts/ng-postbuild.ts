/**
 * Angular post-build (DECISIONS §21.7): Angular renders the pages at build time ONLY. This step
 * turns `dist-angular/browser/` into the static site in `dist/` that the Worker serves:
 *   1. copies `public/` (fonts, icons, manifest, _headers, _redirects) and the built pages, without
 *      Angular's JavaScript and helper files; images from scripts/build-images.ts → `/_assets/`;
 *   2. moves Angular's global CSS to `/_assets/` and links it with an absolute URL;
 *   3. removes every Angular <script>/modulepreload, host elements and empty comments from HTML;
 *   4. inlines the vanilla client scripts a page needs (esbuild) as <script type="module">;
 *   5. writes the CSP <meta> (src/lib/csp.ts) with the hashes of the page's inline scripts;
 *   6. moves `<locale>/404/index.html` → `<locale>/404.html` (Cloudflare's nested 404 pages);
 *   7. writes the sitemaps (same names and format as @astrojs/sitemap) and the `.ics` files.
 * Fails if any executable script other than its own, or any inline event handler, remains.
 * Run: node scripts/run-ts.mjs scripts/ng-postbuild.ts (part of `npm run ng:build`).
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { build } from 'esbuild';
import { locales } from '../src/i18n/config';
import { localizePath } from '../src/i18n/utils';
import type { EventData } from '../src/lib/contentSchema';
import { cspDirectives, cspScriptSources, cspStyleSources } from '../src/lib/csp';
import { buildIcs } from '../src/lib/ics';
import type { ImageManifest } from '../src/lib/imagePresets';

const root = process.cwd();
const source = join(root, 'dist-angular', 'browser');
/** Output folder: dist/ (npm run dev uses dist-dev/ so a dev build never ends up in dist/). */
const out = join(root, process.env['OUT_DIR'] ?? 'dist');
const site = process.env['SITE_URL'] ?? 'https://lifeforall-europe.org';

/** Client scripts: a page gets the script when its HTML contains the marker. */
const clientScripts = [
  { marker: 'data-nav-group', entry: 'angular/src/client/nav.ts' },
  { marker: 'data-menu-open', entry: 'angular/src/client/mobile-menu.ts' },
  { marker: 'data-filter-group', entry: 'angular/src/client/filter.ts' },
  { marker: 'data-copy', entry: 'angular/src/client/copy.ts' },
  { marker: 'data-video', entry: 'angular/src/client/video.ts' },
  { marker: 'data-contact-form', entry: 'angular/src/client/contact-form.ts' },
];

/**
 * Cloudflare Web Analytics (DECISIONS §3, §19): cookieless beacon, only when the public build
 * variable PUBLIC_CF_BEACON_TOKEN is set (same tag as src/layouts/BaseLayout.astro).
 */
const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const beaconToken = process.env['PUBLIC_CF_BEACON_TOKEN'];
const beaconTag = beaconToken
  ? `<script defer src="${BEACON_SRC}" data-cf-beacon="${JSON.stringify({ token: beaconToken }).replace(/"/g, '&quot;')}"></script>`
  : '';

const toPosix = (path: string) => path.split('\\').join('/');
const sha256 = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

async function filesIn(dir: string, ext: string): Promise<string[]> {
  return (await readdir(dir, { recursive: true }))
    .map(String)
    .filter((f) => f.endsWith(ext))
    .map((f) => join(dir, f));
}

async function bundle(entry: string): Promise<string> {
  const result = await build({
    entryPoints: [join(root, entry)],
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  });
  return result.outputFiles[0]?.text.trim() ?? '';
}

/** Removes Angular's runtime traces; returns the cleaned HTML. */
function stripAngular(html: string): string {
  return (
    html
      .replace(/<script\b[^>]*\bsrc=[^>]*><\/script>\s*/g, '')
      .replace(/<link\b[^>]*\brel="modulepreload"[^>]*>\s*/g, '')
      .replace(/<script\b[^>]*\bid="ng-state"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<\/?(lfae-[a-z-]+|router-outlet)\b[^>]*>/g, '')
      .replace(/\s(ng-version|ng-server-context|ngh)="[^"]*"/g, '')
      // Content projection hints (only used at render time).
      .replace(/\sngprojectas="[^"]*"/gi, '')
      // Attribute selectors of attribute components (`<a lfae-button>`).
      .replace(/\slfae-[a-z-]+(="")?(?=[\s>/])/g, '')
      .replace(/<!---->/g, '')
  );
}

function check(html: string, file: string): void {
  const problems: string[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>/g)) {
    const attrs = m[1] ?? '';
    const beacon = attrs.includes(`src="${BEACON_SRC}"`);
    const inline = /type="(module|application\/ld\+json)"/.test(attrs) && !/\bsrc=/.test(attrs);
    if (!beacon && !inline) problems.push(`script ${m[0]}`);
  }
  if (/\son[a-z]+=/i.test(html.replace(/<script\b[\s\S]*?<\/script>/g, '')))
    problems.push('inline event handler');
  if (problems.length) throw new Error(`${file}: ${problems.join(', ')}`);
}

// 1. Copy public/, the pages (no JS, no CSR shell) and the processed images.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'public'), out, { recursive: true });
await cp(source, out, {
  recursive: true,
  filter: (src) => !/\.(js|css)$/.test(src) && !src.endsWith('index.csr.html'),
});
// Only the image files the manifest references (the cache may hold files of older builds).
const images = join(root, '.angular', 'images', '_assets');
const manifest = JSON.parse(
  await readFile(join(root, 'angular', 'src', 'generated', 'images.json'), 'utf8'),
) as ImageManifest;
const imageFiles = new Set(
  Object.values(manifest).flatMap((presets) =>
    Object.values(presets).flatMap((img) =>
      img
        ? [
            img.fallback.src,
            ...img.fallback.srcset.map((c) => c.src),
            ...img.sources.flatMap((s) => s.srcset.map((c) => c.src)),
          ]
        : [],
    ),
  ),
);
await mkdir(join(out, '_assets'), { recursive: true });
for (const src of imageFiles) {
  const name = src.replace(/^\/_assets\//, '');
  if (!existsSync(join(images, name))) throw new Error(`ng-postbuild: missing image ${src}`);
  await cp(join(images, name), join(out, '_assets', name));
}

// 2. Global CSS → /_assets/ (hashed name kept).
const cssFiles = (await readdir(source)).filter((f) => f.endsWith('.css'));
await mkdir(join(out, '_assets'), { recursive: true });
for (const css of cssFiles) await cp(join(source, css), join(out, '_assets', css));

// 3–5. Clean every page, inline its client scripts, write its CSP.
const bundles = new Map<string, string>();
for (const s of clientScripts) bundles.set(s.marker, await bundle(s.entry));

let inlineBytes = 0;
for (const file of await filesIn(out, '.html')) {
  let html = stripAngular(await readFile(file, 'utf8'));
  for (const css of cssFiles) html = html.replace(`href="${css}"`, `href="/_assets/${css}"`);
  if (beaconTag) html = html.replace('</head>', `${beaconTag}</head>`);
  const scripts = clientScripts
    .filter((s) => html.includes(s.marker))
    .map((s) => bundles.get(s.marker) ?? '');
  if (scripts.length) {
    const tags = scripts.map((code) => `<script type="module">${code}</script>`).join('');
    html = html.replace('</body>', `${tags}</body>`);
    inlineBytes += scripts.reduce((n, code) => n + code.length, 0);
  }
  const csp = [
    ...cspDirectives,
    `script-src ${[...cspScriptSources, ...scripts.map(sha256)].join(' ')}`,
    `style-src ${cspStyleSources.join(' ')}`,
  ].join('; ');
  html = html.replace(
    '</head>',
    `<meta http-equiv="content-security-policy" content="${csp}"></head>`,
  );
  check(html, toPosix(relative(out, file)));
  await writeFile(file, html);
}

// 6. Cloudflare serves the nearest 404.html up the path: `404/index.html` → `404.html`.
for (const dir of ['', ...(await readdir(out))]) {
  const nested = join(out, dir, '404', 'index.html');
  if (!existsSync(nested)) continue;
  await rename(nested, join(out, dir, '404.html'));
  await rm(join(out, dir, '404'), { recursive: true, force: true });
}

// 7a. Sitemaps: one per locale (DECISIONS §2), every page except the 404s, sorted like
// @astrojs/sitemap, same XML header and namespaces.
const pagePaths = (await filesIn(out, 'index.html'))
  .map((f) => `/${toPosix(relative(out, f)).replace(/index\.html$/, '')}`)
  .sort();
const urlset = (paths: string[]) =>
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">' +
  paths.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`).join('') +
  '</urlset>';
const chunks = {
  es: pagePaths.filter((p) => p.startsWith('/es/')),
  pt: pagePaths.filter((p) => !p.startsWith('/es/')),
};
for (const [name, paths] of Object.entries(chunks))
  await writeFile(join(out, `sitemap-${name}-0.xml`), urlset(paths));
await writeFile(
  join(out, 'sitemap-index.xml'),
  '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    Object.keys(chunks)
      .map((n) => `<sitemap><loc>${new URL(`/sitemap-${n}-0.xml`, site).href}</loc></sitemap>`)
      .join('') +
    '</sitemapindex>',
);

// 7b. Add-to-calendar files for every event that has a page in that locale (= upcoming).
const content = JSON.parse(
  await readFile(join(root, 'angular', 'src', 'generated', 'content.json'), 'utf8'),
) as { collections: { events: { id: string; data: EventData }[] } };
let icsCount = 0;
for (const locale of locales) {
  for (const event of content.collections.events) {
    const d = event.data;
    const path = localizePath({ key: 'eventDetail', slugs: d.slug, id: event.id }, locale);
    if (!path || !existsSync(join(out, path, 'index.html'))) continue;
    const body = buildIcs({
      uid: `${event.id}@lifeforall-europe.org`,
      title: d.title[locale] ?? d.title.pt,
      startDate: new Date(d.startDate),
      endDate: d.endDate ? new Date(d.endDate) : undefined,
      location: [d.venue, d.location[locale] ?? d.location.pt].filter(Boolean).join(', '),
      description: d.summary?.[locale],
      url: new URL(path, site).href,
    });
    await mkdir(join(out, 'ics', locale), { recursive: true });
    await writeFile(join(out, 'ics', locale, `${event.id}.ics`), body);
    icsCount += 1;
  }
}

const html = await filesIn(out, '.html');
const js = await filesIn(out, '.js');
console.warn(
  `ng-postbuild: ${html.length} HTML pages, ${js.length} .js files, ${inlineBytes} bytes of inline client script, ${icsCount} .ics, ${pagePaths.length} sitemap URLs → ${toPosix(relative(root, out))}`,
);
