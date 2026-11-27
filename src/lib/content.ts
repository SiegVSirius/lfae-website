/**
 * Content access for templates. Keeps sample filtering and locale availability in one place so
 * a Sanity loader can replace the file loader without template changes.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale, Localized } from '@/i18n/config';
import { byStartDate, isUpcoming } from './events';

/**
 * Sample entries (`sample: true`) never appear in production builds. They are visible only in
 * `npm run dev`, or in a build with `SHOW_SAMPLES=true` (e.g. to preview a template).
 */
export const showSamples = import.meta.env.DEV || import.meta.env['SHOW_SAMPLES'] === 'true';

type WithSample = { data: { sample: boolean } };
const visible = <T extends WithSample>(entry: T): boolean => showSamples || !entry.data.sample;

/** An entry exists in a locale when its localized slug (or title, for pages) is set. */
export function hasLocale(field: Localized<string>, locale: Locale): boolean {
  const value = field[locale];
  return typeof value === 'string' && value.length > 0;
}

export async function getChurches(locale?: Locale): Promise<CollectionEntry<'churches'>[]> {
  const all = await getCollection('churches', visible);
  return all
    .filter((c) => !locale || hasLocale(c.data.slug, locale))
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getPrograms(locale?: Locale): Promise<CollectionEntry<'programs'>[]> {
  const all = await getCollection('programs', visible);
  return all
    .filter((p) => !locale || hasLocale(p.data.slug, locale))
    .sort((a, b) => a.data.order - b.data.order);
}

/** All events (any date) — used to generate detail pages. */
export async function getAllEvents(locale?: Locale): Promise<CollectionEntry<'events'>[]> {
  const all = await getCollection('events', visible);
  return all.filter((e) => !locale || hasLocale(e.data.slug, locale));
}

/** Upcoming events only, soonest first. Past events disappear at the next build. */
export async function getUpcomingEvents(
  locale: Locale,
  now: Date = new Date(),
): Promise<CollectionEntry<'events'>[]> {
  const events = await getAllEvents(locale);
  return events.filter((e) => isUpcoming(e.data, now)).sort((a, b) => byStartDate(a.data, b.data));
}

export async function getResources(locale?: Locale): Promise<CollectionEntry<'resources'>[]> {
  const all = await getCollection('resources', visible);
  return all
    .filter((r) => !locale || hasLocale(r.data.title, locale))
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getGiving(locale?: Locale): Promise<CollectionEntry<'giving'>[]> {
  const all = await getCollection('giving', visible);
  return all
    .filter((g) => !locale || hasLocale(g.data.title, locale))
    .sort((a, b) => a.data.order - b.data.order);
}

/** Editable page content for a route key (e.g. `about`), if it exists and is visible. */
export async function getPage(id: string): Promise<CollectionEntry<'pages'> | undefined> {
  const [entry] = await getCollection('pages', (p) => p.id === id && visible(p));
  return entry;
}
