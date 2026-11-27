/**
 * Add-to-calendar files, generated at build time: /ics/<locale>/<event-id>.ics
 * One per upcoming event and locale (past events disappear with the daily rebuild).
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { locales, type Locale } from '@/i18n/config';
import { localizePath } from '@/i18n/utils';
import { getUpcomingEvents } from '@/lib/content';
import { buildIcs } from '@/lib/ics';

export const getStaticPaths = (async () => {
  const paths = [];
  for (const locale of locales) {
    for (const event of await getUpcomingEvents(locale)) {
      paths.push({ params: { locale, id: event.id }, props: { locale, event } });
    }
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props, site }) => {
  const { locale, event } = props as { locale: Locale; event: CollectionEntry<'events'> };
  const d = event.data;
  const path = localizePath({ key: 'eventDetail', slugs: d.slug, id: event.id }, locale);
  const origin = site ?? new URL('https://lifeforall-europe.org');
  const body = buildIcs({
    uid: `${event.id}@lifeforall-europe.org`,
    title: d.title[locale] ?? d.title.pt,
    startDate: d.startDate,
    endDate: d.endDate,
    location: [d.venue, d.location[locale] ?? d.location.pt].filter(Boolean).join(', '),
    description: d.summary?.[locale],
    url: path ? new URL(path, origin).href : undefined,
  });
  return new Response(body, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
