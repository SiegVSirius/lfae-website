import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');

/** Every page path listed in the built sitemaps (e.g. '/', '/es/eventos/'). */
export function sitemapPaths(): string[] {
  const files = readdirSync(dist).filter((f) => /^sitemap-(?!index).*\.xml$/.test(f));
  if (files.length === 0) throw new Error('No sitemaps in dist/ — run `npm run build` first.');
  return files.flatMap((f) =>
    [...readFileSync(join(dist, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1] ?? '/').pathname,
    ),
  );
}

export const localeOf = (path: string) => (path.startsWith('/es/') ? 'es' : 'pt');
export const htmlLangOf = (path: string) => (localeOf(path) === 'es' ? 'es-ES' : 'pt-PT');

/** 404 pages are not in the sitemap; test them explicitly. */
export const notFoundPages = ['/404.html', '/es/404.html'];
