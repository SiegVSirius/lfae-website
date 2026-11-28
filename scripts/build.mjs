// Site build (DECISIONS §21.20). Angular renders every page at build time; the result is the
// static site in dist/ (or $OUT_DIR, used by `npm run dev`) that the Worker serves (wrangler.toml).
// Build variables (SITE_URL, SHOW_SAMPLES, PUBLIC_CF_BEACON_TOKEN, PUBLIC_TURNSTILE_SITE_KEY) come
// from the environment (Workers Builds, GitHub Actions) or from an optional local .env file;
// variables already set in the environment win.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

const steps = [
  ['scripts/build-assets.mjs'],
  ['scripts/run-ts.mjs', 'scripts/build-content.ts'],
  ['scripts/run-ts.mjs', 'scripts/build-images.ts'],
  ['node_modules/@angular/cli/bin/ng.js', 'build'],
  ['scripts/run-ts.mjs', 'scripts/ng-postbuild.ts'],
];

for (const args of steps) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit', env: process.env });
  if (result.status !== 0) {
    console.error(`build: step failed: ${args.join(' ')}`);
    process.exit(result.status ?? 1);
  }
}
