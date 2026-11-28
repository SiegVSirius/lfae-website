/**
 * Content access at build time (prerender), from angular/src/generated/content.json written by
 * scripts/build-content.ts. Same selection rules as src/lib/content.ts (Astro): locale
 * availability, order, upcoming events only. Samples were already removed by the content build.
 */
import type { Locale, Localized } from '../../../src/i18n/config';
import type {
  ChurchData,
  EventData,
  GivingData,
  PageData,
  ProgramData,
  ResourceData,
} from '../../../src/lib/contentSchema';
import { byStartDate, isUpcoming } from '../../../src/lib/events';
import raw from '../generated/content.json';

export interface Entry<T> {
  id: string;
  data: T;
}

interface ContentFile {
  generatedAt: string;
  collections: {
    events: Entry<EventData>[];
    churches: Entry<ChurchData>[];
    programs: Entry<ProgramData>[];
    resources: Entry<ResourceData>[];
    giving: Entry<GivingData>[];
    pages: Entry<PageData>[];
  };
}

/** JSON dates are ISO strings: turn them back into Date objects (as Zod's coerce.date gives). */
const toDate = (value: unknown) => new Date(String(value));
const file = raw as unknown as ContentFile;
const events: Entry<EventData>[] = file.collections.events.map((e) => ({
  id: e.id,
  data: {
    ...e.data,
    startDate: toDate(e.data.startDate),
    ...(e.data.endDate ? { endDate: toDate(e.data.endDate) } : {}),
  },
}));
const pages: Entry<PageData>[] = file.collections.pages.map((p) => ({
  id: p.id,
  data: { ...p.data, ...(p.data.updatedAt ? { updatedAt: toDate(p.data.updatedAt) } : {}) },
}));

/** An entry exists in a locale when its localized slug (or title) is set. */
export function hasLocale(field: Localized<string>, locale: Locale): boolean {
  const value = field[locale];
  return typeof value === 'string' && value.length > 0;
}

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
  a.data.order - b.data.order;

export const getChurches = (locale?: Locale): Entry<ChurchData>[] =>
  file.collections.churches.filter((c) => !locale || hasLocale(c.data.slug, locale)).sort(byOrder);

export const getPrograms = (locale?: Locale): Entry<ProgramData>[] =>
  file.collections.programs.filter((p) => !locale || hasLocale(p.data.slug, locale)).sort(byOrder);

export const getAllEvents = (locale?: Locale): Entry<EventData>[] =>
  events.filter((e) => !locale || hasLocale(e.data.slug, locale));

/** Upcoming events only, soonest first. Past events disappear at the next build. */
export const getUpcomingEvents = (locale: Locale, now: Date = new Date()): Entry<EventData>[] =>
  getAllEvents(locale)
    .filter((e) => isUpcoming(e.data, now))
    .sort((a, b) => byStartDate(a.data, b.data));

export const getResources = (locale?: Locale): Entry<ResourceData>[] =>
  file.collections.resources
    .filter((r) => !locale || hasLocale(r.data.title, locale))
    .sort(byOrder);

export const getGiving = (locale?: Locale): Entry<GivingData>[] =>
  file.collections.giving.filter((g) => !locale || hasLocale(g.data.title, locale)).sort(byOrder);

export const getPage = (id: string): Entry<PageData> | undefined => pages.find((p) => p.id === id);
