// Compares the Astro build (dist/) with the Angular build (dist-angular/site/) during the
// migration (DECISIONS §21.2): same pages at the same paths, same <html lang>, identical sitemaps,
// same .ics files (ignoring DTSTAMP, the build time), identical public/ files. Asset folders
// (_astro/ vs _assets/) are listed but not compared: their names are build-specific.
// Build both first (npm run build; npm run ng:build) on the same day. Exit code 1 on differences.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const astro = join(process.cwd(), 'dist');
const angular = join(process.cwd(), 'dist-angular', 'site');
const ASSET_DIRS = /^(_astro|_assets)\//;

async function list(dir) {
  return (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile())
    .map((e) =>
      join(e.parentPath, e.name)
        .slice(dir.length + 1)
        .split('\\')
        .join('/'),
    )
    .sort();
}

const hash = (buf) => createHash('sha256').update(buf).digest('hex');
const langOf = (html) => /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1] ?? '(none)';

const [a, b] = await Promise.all([list(astro), list(angular)]);
const problems = [];
const only = (x, y) => x.filter((f) => !ASSET_DIRS.test(f) && !y.includes(f));
for (const f of only(a, b)) problems.push(`only in dist/: ${f}`);
for (const f of only(b, a)) problems.push(`only in dist-angular/site/: ${f}`);

/**
 * Markup of the shared page parts, as the browser parses it (JavaScript off): a normalized tree
 * of each region — tags, attributes (sorted; class tokens sorted; framework scoping attributes
 * and asset URLs dropped) and whitespace-collapsed text. Head: SEO/meta/link tags as a sorted set
 * (stylesheets, <style>, the CSP meta and module scripts are build-specific and skipped).
 */
const REGIONS = ['.skip-link', 'header.header', '#mobile-menu', 'main#main', 'footer.footer'];
function snapshot(regions) {
  const skipAttr = (n) => /^(data-astro-cid|_ngcontent|_nghost|data-astro-source)/.test(n);
  const norm = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent.replace(/\s+/g, ' ').trim();
      return text ? `"${text}"` : '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    // Inline module scripts: Astro puts each after its component, Angular's post-build at the end
    // of <body>; their content is checked by the e2e tests, not here.
    if (node.localName === 'script' && node.getAttribute('type') === 'module') return '';
    // Processed images: build-specific file names → `ASSET.<ext>` (width descriptors are kept).
    const asset = (v) => v.replace(/\/_(astro|assets)\/[^\s,]+\.(\w+)/g, 'ASSET.$2');
    const attrs = [...node.attributes]
      .filter((at) => !skipAttr(at.name))
      .map((at) => {
        const value =
          at.name === 'class'
            ? at.value.split(/\s+/).filter(Boolean).sort().join(' ')
            : asset(at.value);
        return `${at.name}=${JSON.stringify(value)}`;
      })
      .sort();
    const children = [...node.childNodes].map(norm).filter(Boolean);
    return `<${node.localName}${attrs.length ? ` ${attrs.join(' ')}` : ''}>${children.join('')}</${node.localName}>`;
  };
  const head = [...document.head.children]
    .filter((el) => {
      if (el.localName === 'style') return false;
      if (el.localName === 'link' && el.getAttribute('rel') === 'stylesheet') return false;
      if (el.getAttribute('http-equiv') === 'content-security-policy') return false;
      if (el.localName === 'script') return el.getAttribute('type') === 'application/ld+json';
      return true;
    })
    .map((el) =>
      el.localName === 'script'
        ? `ld+json ${JSON.stringify(JSON.parse(el.textContent))}`
        : norm(el),
    )
    .sort();
  // Tree + rendered text: the tree drops whitespace-only text, so spacing between inline
  // elements ("privacidade.*" vs "privacidade . *") is checked through innerText — with all CSS
  // off in both builds (Astro's CSS is in files, Angular's partly inline).
  for (const sheet of document.styleSheets) sheet.disabled = true;
  const body = regions.map((sel) => {
    const el = document.querySelector(sel);
    if (!el) return `${sel}: (missing)`;
    return `${sel}: ${norm(el)}\nTEXT: ${el.innerText
      .replace(/[ \t]+/g, ' ')
      .replace(/ ?\n ?/g, '\n')
      .trim()}`;
  });
  return { head, body };
}

/** First differing position of two strings, with some context. */
function firstDiff(x, y) {
  let i = 0;
  while (i < x.length && x[i] === y[i]) i += 1;
  const from = Math.max(0, i - 80);
  return `\n    astro:   …${x.slice(from, i + 120)}\n    angular: …${y.slice(from, i + 120)}`;
}

const browser = await chromium.launch();
const context = await browser.newContext({ javaScriptEnabled: false });
const tab = await context.newPage();
await tab.route('**/*', (route) => route.abort());
const domOf = async (html) => {
  await tab.setContent(html, { waitUntil: 'domcontentloaded' });
  return tab.evaluate(snapshot, REGIONS);
};

let pages = 0;
for (const f of a.filter((f) => b.includes(f) && !ASSET_DIRS.test(f))) {
  const [x, y] = await Promise.all([readFile(join(astro, f)), readFile(join(angular, f))]);
  if (f.endsWith('.html')) {
    pages += 1;
    const [lx, ly] = [langOf(x.toString()), langOf(y.toString())];
    if (lx !== ly) problems.push(`lang differs: ${f} (${lx} vs ${ly})`);
    const [dx, dy] = [await domOf(x.toString()), await domOf(y.toString())];
    const hx = dx.head.join('\n');
    const hy = dy.head.join('\n');
    if (hx !== hy) problems.push(`<head> differs: ${f}${firstDiff(hx, hy)}`);
    dx.body.forEach((region, i) => {
      const other = dy.body[i] ?? '';
      if (region !== other) problems.push(`${REGIONS[i]} differs: ${f}${firstDiff(region, other)}`);
    });
  } else if (f.endsWith('.ics')) {
    const strip = (buf) => buf.toString().replace(/^DTSTAMP:.*\r\n/m, '');
    if (strip(x) !== strip(y)) problems.push(`.ics differs: ${f}`);
  } else if (hash(x) !== hash(y)) {
    problems.push(`content differs: ${f}`);
  }
}

await browser.close();

const assets = (files, dir) => files.filter((f) => f.startsWith(dir)).length;
console.warn(
  `compare-builds: ${pages} HTML pages in both; assets: dist/_astro ${assets(a, '_astro/')} files, dist-angular/site/_assets ${assets(b, '_assets/')} files`,
);
if (problems.length) {
  console.warn(`${problems.length} difference(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.warn(
  'compare-builds: no differences in paths, languages, <head>, header, mobile menu, main, footer, sitemaps, .ics or public files.',
);
