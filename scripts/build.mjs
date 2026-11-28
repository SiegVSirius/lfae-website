// Site build (DECISIONS §21.20). Angular renders every page at build time; the result is the
// static site in dist/ that the Worker serves (wrangler.toml).
//   node scripts/build.mjs           → dist/        (npm run build)
//   node scripts/build.mjs --astro   → dist-astro/  (npm run build:astro, the old build, kept for
//                                                    `npm run compare` until it is removed)
// Build variables (SITE_URL, SHOW_SAMPLES, PUBLIC_CF_BEACON_TOKEN, PUBLIC_TURNSTILE_SITE_KEY) come
// from the environment (Workers Builds, GitHub Actions) or from an optional local .env file;
// variables already set in the environment win.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

const node = (...args) => [process.execPath, args];
const steps = process.argv.includes('--astro')
  ? [
      node('scripts/build-assets.mjs'),
      node('node_modules/astro/bin/astro.mjs', 'build', '--outDir', 'dist-astro'),
      node('scripts/postbuild.mjs', 'dist-astro'),
    ]
  : [
      node('scripts/build-assets.mjs'),
      node('scripts/run-ts.mjs', 'scripts/build-content.ts'),
      node('scripts/run-ts.mjs', 'scripts/build-images.ts'),
      node('node_modules/@angular/cli/bin/ng.js', 'build'),
      node('scripts/run-ts.mjs', 'scripts/ng-postbuild.ts'),
    ];

for (const [cmd, args] of steps) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', env: process.env });
  if (result.status !== 0) {
    console.error(`build: step failed: ${args.join(' ')}`);
    process.exit(result.status ?? 1);
  }
}
