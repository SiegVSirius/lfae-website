// Compares the Astro build (dist/) with the Angular build (dist-angular/site/) during the
// migration (DECISIONS §21.2): same pages at the same paths, same <html lang>, identical sitemaps,
// same .ics files (ignoring DTSTAMP, the build time), identical public/ files. Asset folders
// (_astro/ vs _assets/) are listed but not compared: their names are build-specific.
// Build both first (npm run build; npm run ng:build) on the same day. Exit code 1 on differences.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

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

let pages = 0;
for (const f of a.filter((f) => b.includes(f) && !ASSET_DIRS.test(f))) {
  const [x, y] = await Promise.all([readFile(join(astro, f)), readFile(join(angular, f))]);
  if (f.endsWith('.html')) {
    pages += 1;
    const [lx, ly] = [langOf(x.toString()), langOf(y.toString())];
    if (lx !== ly) problems.push(`lang differs: ${f} (${lx} vs ${ly})`);
  } else if (f.endsWith('.ics')) {
    const strip = (buf) => buf.toString().replace(/^DTSTAMP:.*\r\n/m, '');
    if (strip(x) !== strip(y)) problems.push(`.ics differs: ${f}`);
  } else if (hash(x) !== hash(y)) {
    problems.push(`content differs: ${f}`);
  }
}

const assets = (files, dir) => files.filter((f) => f.startsWith(dir)).length;
console.log(
  `compare-builds: ${pages} HTML pages in both; assets: dist/_astro ${assets(a, '_astro/')} files, dist-angular/site/_assets ${assets(b, '_assets/')} files`,
);
if (problems.length) {
  console.log(`${problems.length} difference(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('compare-builds: no differences in paths, languages, sitemaps, .ics or public files.');
