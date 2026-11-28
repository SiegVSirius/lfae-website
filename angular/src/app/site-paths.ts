/**
 * Every path to prerender and what it shows. Spike (migration phase 1): static routes from the
 * route map plus the two 404 pages; content detail pages come with the content pipeline (phase 2).
 */
import { locales, type Locale } from '../../../src/i18n/config';
import { staticRoutes, type StaticRouteKey } from '../../../src/i18n/routes';
import { homePath, localizePath } from '../../../src/i18n/utils';

export type PageRef =
  { kind: 'static'; locale: Locale; key: StaticRouteKey } | { kind: 'notFound'; locale: Locale };

/** Path of the localized 404 page before the post-build move (`/es/404/` → `es/404.html`). */
const notFoundPath = (locale: Locale) => `${homePath(locale)}404/`;

export function allPages(): { path: string; page: PageRef }[] {
  const pages: { path: string; page: PageRef }[] = [];
  for (const locale of locales) {
    for (const key of Object.keys(staticRoutes) as StaticRouteKey[]) {
      const path = localizePath({ key }, locale);
      if (path) pages.push({ path, page: { kind: 'static', locale, key } });
    }
    pages.push({ path: notFoundPath(locale), page: { kind: 'notFound', locale } });
  }
  const seen = new Set<string>();
  for (const { path } of pages) {
    if (seen.has(path)) throw new Error(`Duplicate route: ${path}`);
    seen.add(path);
  }
  return pages;
}

export const allPaths = (): string[] => allPages().map((p) => p.path);

/** Resolves a URL path ('/es/eventos/' or 'es/eventos') to its page. */
export function pageFor(path: string): PageRef | undefined {
  const clean = `/${path.replace(/^\/|\/$/g, '')}/`.replace('//', '/');
  return allPages().find((p) => p.path === clean)?.page;
}
