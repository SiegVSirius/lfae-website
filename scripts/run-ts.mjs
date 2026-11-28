// Runs a TypeScript build script that imports the site's framework-free modules (src/i18n,
// src/lib). Node can't resolve their extension-less imports, so the script is bundled first with
// esbuild (npm packages stay external) into .angular/scripts/ and then run.
// Usage: node scripts/run-ts.mjs scripts/build-content.ts
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const entry = process.argv[2];
if (!entry) throw new Error('Usage: node scripts/run-ts.mjs <script.ts>');
const outfile = join(
  process.cwd(),
  '.angular',
  'scripts',
  basename(entry).replace(/\.ts$/, '.mjs'),
);
await build({
  entryPoints: [resolve(entry)],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  logLevel: 'warning',
});
await import(pathToFileURL(outfile).href);
