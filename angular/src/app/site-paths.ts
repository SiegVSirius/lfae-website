/**
 * Every path to prerender and what it shows — same set and order as Astro's
 * src/pages/[...path].astro: per locale, the static routes of the route map, then church, event
 * (upcoming only) and program detail pages; plus the two 404 pages.
 */
import { locales, type Locale } from '../../../src/i18n/config';
import { staticRoutes, type StaticRouteKey } from '../../../src/i18n/routes';
import { homePath, localizePath } from '../../../src/i18n/utils';
import { getChurches, getPrograms, getUpcomingEvents } from './content';

export type PageRef =
  | { kind: 'static'; locale: Locale; key: StaticRouteKey }
  | { kind: 'church' | 'event' | 'program'; locale: Locale; id: string }
  | { kind: 'notFound'; locale: Locale };

/** Path of the localized 404 page before the post-build move (`/es/404/` → `es/404.html`). */
const notFoundPath = (locale: Locale) => `${homePath(locale)}404/`;

function buildPages(): { path: string; page: PageRef }[] {
  const pages: { path: string; page: PageRef }[] = [];
  const add = (path: string | undefined, page: PageRef) => {
    if (path) pages.push({ path, page });
  };
  for (const locale of locales) {
    for (const key of Object.keys(staticRoutes) as StaticRouteKey[])
      add(localizePath({ key }, locale), { kind: 'static', locale, key });
    for (const c of getChurches(locale))
      add(localizePath({ key: 'churchDetail', slugs: c.data.slug, id: c.id }, locale), {
        kind: 'church',
        locale,
        id: c.id,
      });
    // Only upcoming events get pages: past events disappear entirely (DECISIONS §5).
    for (const e of getUpcomingEvents(locale))
      add(localizePath({ key: 'eventDetail', slugs: e.data.slug, id: e.id }, locale), {
        kind: 'event',
        locale,
        id: e.id,
      });
    for (const p of getPrograms(locale))
      add(localizePath({ key: 'programDetail', slugs: p.data.slug, id: p.id }, locale), {
        kind: 'program',
        locale,
        id: p.id,
      });
  }
  for (const locale of locales)
    pages.push({ path: notFoundPath(locale), page: { kind: 'notFound', locale } });
  const seen = new Set<string>();
  for (const { path } of pages) {
    if (seen.has(path)) throw new Error(`Duplicate route: ${path}`);
    seen.add(path);
  }
  return pages;
}

let cache: { path: string; page: PageRef }[] | undefined;
/** Computed once per build, so every page sees the same "now" for upcoming events. */
export const allPages = () => (cache ??= buildPages());

export const allPaths = (): string[] => allPages().map((p) => p.path);

/** Resolves a URL path ('/es/eventos/' or 'es/eventos') to its page. */
export function pageFor(path: string): PageRef | undefined {
  const clean = `/${path.replace(/^\/|\/$/g, '')}/`.replace('//', '/');
  return allPages().find((p) => p.path === clean)?.page;
}
