// Full-page screenshots of the production build at 390px and 1440px.
// Usage (after `npm run build`):
//   node scripts/screenshots.mjs <outDir> [path ...]      e.g. docs/screenshots/phase3a / /igrejas/lisboa/
//   node scripts/screenshots.mjs <outDir> --all           every page in the sitemaps (+ 404s)
// Files: <outDir>/<slug>-<width>.png  (slug: "home", "es-home", "igrejas-lisboa", …)
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [outDir, ...args] = process.argv.slice(2);
if (!outDir) {
  console.error('Usage: node scripts/screenshots.mjs <outDir> [path ...|--all]');
  process.exit(1);
}
const PORT = 4396;
const WIDTHS = [390, 1440];
const dist = join(process.cwd(), 'dist');

function sitemapPaths() {
  return readdirSync(dist)
    .filter((f) => /^sitemap-(?!index).*\.xml$/.test(f))
    .flatMap((f) =>
      [...readFileSync(join(dist, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        (m) => new URL(m[1]).pathname,
      ),
    )
    .concat(['/404.html', '/es/404.html']);
}

const paths = args.includes('--all') ? sitemapPaths() : args.length ? args : ['/'];
const slug = (p) =>
  p === '/'
    ? 'home'
    : p === '/es/'
      ? 'es-home'
      : p.replace(/^\/|\/$|\.html$/g, '').replace(/\//g, '-');

mkdirSync(outDir, { recursive: true });
// Same server as the tests: the production Worker and asset rules over dist/.
const server = spawn(
  process.execPath,
  ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(PORT), '--ip', 'localhost'],
  { stdio: 'ignore' },
);
const base = `http://localhost:${PORT}`;
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try {
    up = (await fetch(base + '/')).ok;
  } catch {
    /* server not up yet (wrangler dev takes a while on first start) */
  }
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) console.error(`screenshots: server on ${base} did not start within 60 s`);

const browser = await chromium.launch();
try {
  for (const width of WIDTHS) {
    // Reduced motion: captures show the final layout, not cards mid-animation.
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: 'networkidle' });
      // Scroll through the page so lazy-loaded images load, then wait for all images.
      await page.evaluate(async () => {
        // behavior 'instant' overrides the site's `scroll-behavior: smooth`.
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
        await Promise.all(
          [...document.images].map((img) =>
            img.complete
              ? null
              : new Promise((r) => img.addEventListener('load', r, { once: true })),
          ),
        );
      });
      await page.screenshot({ path: join(outDir, `${slug(p)}-${width}.png`), fullPage: true });
    }
    await page.close();
  }
} finally {
  await browser.close();
  // wrangler starts workerd as a child process: stop the whole tree (Windows needs taskkill).
  if (process.platform === 'win32' && server.pid)
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill();
}
console.warn(`screenshots: ${paths.length} page(s) × ${WIDTHS.length} widths → ${outDir}`);
