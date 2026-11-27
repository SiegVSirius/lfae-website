// Post-build fixes for Cloudflare Pages.
// Cloudflare serves the nearest `404.html` up the requested path, so each locale needs
// `<prefix>/404.html`. Astro's `directory` format emits `es/404/index.html`: move it.
import { readdir, rename, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

for (const entry of await readdir(dist)) {
  const nested = join(dist, entry, '404', 'index.html');
  const exists = await stat(nested).then(
    () => true,
    () => false,
  );
  if (!exists) continue;
  await rename(nested, join(dist, entry, '404.html'));
  await rm(join(dist, entry, '404'), { recursive: true, force: true });
  console.warn(`postbuild: ${entry}/404/index.html → ${entry}/404.html`);
}
