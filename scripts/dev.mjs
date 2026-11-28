// Local preview with sample entries (CLAUDE.md "Content": samples only in `npm run dev`).
// The site only exists after the build (Angular renders it at build time, DECISIONS §21.7), so
// this builds it with SHOW_SAMPLES=true into dist-dev/ (never dist/, which the tests and the
// deploy use) and serves it with `wrangler dev` on http://localhost:4321 — the production Worker
// and asset rules. No live reload: after changing content or code, stop it (Ctrl+C) and run again.
import { spawnSync } from 'node:child_process';

const env = { ...process.env, SHOW_SAMPLES: 'true', OUT_DIR: 'dist-dev' };
const build = spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit', env });
if (build.status !== 0) process.exit(build.status ?? 1);

console.warn('dev: serving dist-dev/ (with samples) on http://localhost:4321');
const serve = spawnSync(
  process.execPath,
  [
    'node_modules/wrangler/bin/wrangler.js',
    'dev',
    '--assets',
    './dist-dev',
    '--port',
    '4321',
    '--ip',
    'localhost',
    '--persist-to',
    '.wrangler/state-dev',
  ],
  { stdio: 'inherit', env },
);
process.exit(serve.status ?? 0);
