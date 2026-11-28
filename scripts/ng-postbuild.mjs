// Angular post-build (migration spike, DECISIONS §21.7): Angular renders the pages at build time
// ONLY. This step turns `dist-angular/browser/` into a plain static site in `dist-angular/site/`:
//   1. copies the build without Angular's JavaScript and helper files;
//   2. removes every Angular <script>/modulepreload, host elements and empty comments from HTML;
//   3. inlines the vanilla client scripts a page needs (esbuild) as <script type="module">;
//   4. writes the same CSP <meta> as astro.config.ts, with the hashes of the page's inline scripts;
//   5. moves `<locale>/404/index.html` → `<locale>/404.html` (Cloudflare's nested 404 pages).
// It fails if any executable script other than its own, or any inline event handler, remains.
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'dist-angular', 'browser');
const out = join(root, 'dist-angular', 'site');

/** Client scripts: a page gets the script when its HTML contains the marker. */
const clientScripts = [{ marker: 'data-copy', entry: 'angular/src/client/copy.ts' }];

/** Same policy as astro.config.ts `security.csp` (keep in sync until Astro is removed). */
const cspDirectives = [
  "default-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  'frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com',
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
];
const scriptSources = [
  "'self'",
  'https://challenges.cloudflare.com',
  'https://static.cloudflareinsights.com',
];
const styleSources = ["'self'", "'unsafe-inline'"];

const SKIP = (name) => name.endsWith('.js') || name === 'index.csr.html';

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => {
      const full = join(dir, e.name);
      if (e.isDirectory()) return htmlFiles(full);
      return e.name.endsWith('.html') ? [full] : [];
    }),
  );
  return nested.flat();
}

const sha256 = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

async function bundle(entry) {
  const result = await build({
    entryPoints: [join(root, entry)],
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  });
  return result.outputFiles[0].text.trim();
}

/** Removes Angular's runtime traces; returns the cleaned HTML. */
function stripAngular(html) {
  return html
    .replace(/<script\b[^>]*\bsrc=[^>]*><\/script>\s*/g, '')
    .replace(/<link\b[^>]*\brel="modulepreload"[^>]*>\s*/g, '')
    .replace(/<script\b[^>]*\bid="ng-state"[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/<\/?(lfae-[a-z-]+|router-outlet)\b[^>]*>/g, '')
    .replace(/\s(ng-version|ng-server-context|ngh)="[^"]*"/g, '')
    .replace(/<!---->/g, '');
}

function check(html, file) {
  const problems = [];
  for (const m of html.matchAll(/<script\b([^>]*)>/g)) {
    const attrs = m[1] ?? '';
    if (!/type="(module|application\/ld\+json)"/.test(attrs) || /\bsrc=/.test(attrs))
      problems.push(`script ${m[0]}`);
  }
  if (/\son[a-z]+=/i.test(html.replace(/<script\b[\s\S]*?<\/script>/g, '')))
    problems.push('inline event handler');
  if (problems.length) throw new Error(`${file}: ${problems.join(', ')}`);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(source, out, { recursive: true, filter: (src) => !SKIP(src.split(/[\\/]/).pop() ?? '') });

const bundles = new Map();
for (const s of clientScripts) bundles.set(s.marker, await bundle(s.entry));

let inlineBytes = 0;
const files = await htmlFiles(out);
for (const file of files) {
  let html = stripAngular(await readFile(file, 'utf8'));
  const scripts = clientScripts
    .filter((s) => html.includes(s.marker))
    .map((s) => bundles.get(s.marker));
  if (scripts.length) {
    const tags = scripts.map((code) => `<script type="module">${code}</script>`).join('');
    html = html.replace('</body>', `${tags}</body>`);
    inlineBytes += scripts.reduce((n, code) => n + code.length, 0);
  }
  const csp = [
    ...cspDirectives,
    `script-src ${[...scriptSources, ...scripts.map(sha256)].join(' ')}`,
    `style-src ${styleSources.join(' ')}`,
  ].join('; ');
  html = html.replace(
    '</head>',
    `<meta http-equiv="content-security-policy" content="${csp}"></head>`,
  );
  check(html, relative(out, file));
  await writeFile(file, html);
}

// Cloudflare serves the nearest 404.html up the path: `404/index.html` → `404.html`.
for (const dir of ['', ...(await readdir(out))]) {
  const nested = join(out, dir, '404', 'index.html');
  if (!(await stat(nested).catch(() => null))) continue;
  await rename(nested, join(out, dir, '404.html'));
  await rm(join(out, dir, '404'), { recursive: true, force: true });
}

const pages = await htmlFiles(out);
const jsFiles = (await readdir(out, { recursive: true })).filter((f) => f.endsWith('.js'));
console.warn(
  `ng-postbuild: ${pages.length} HTML pages, ${jsFiles.length} .js files, ${inlineBytes} bytes of inline client script in total → ${relative(root, out)}`,
);
