/** JSON-LD builders (schema.org). Pages pass the result to BaseLayout's `jsonLd` slot. */
import type { Locale } from '@/i18n/config';
import type { ChurchData, EventData } from './contentSchema';
import { site } from './site';

export type JsonLd = Record<string, unknown>;

/** The fields these builders read (Astro and Angular content entries both fit). */
interface EventEntry {
  data: Pick<EventData, 'title' | 'startDate' | 'endDate' | 'venue' | 'location' | 'summary'>;
}
interface ChurchEntry {
  data: Pick<ChurchData, 'name' | 'address' | 'city' | 'coordinates' | 'services'>;
}

export function organization(origin: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: origin,
    logo: new URL('/favicon-512.png', origin).href,
    email: site.email,
    sameAs: Object.values(site.social),
  };
}

export function eventLd(event: EventEntry, locale: Locale, url: string): JsonLd {
  const d = event.data;
  const day = (date: Date) => date.toISOString().slice(0, 10);
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: d.title[locale] ?? d.title.pt,
    startDate: day(d.startDate),
    endDate: day(d.endDate ?? d.startDate),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: d.venue ?? d.location[locale] ?? d.location.pt,
      address: d.location[locale] ?? d.location.pt,
    },
    description: d.summary?.[locale],
    url,
    organizer: { '@type': 'Organization', name: site.name },
  };
}

const schemaDays: Record<string, string> = {
  sunday: 'Sunday',
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
};

export function churchLd(church: ChurchEntry, locale: Locale, url: string): JsonLd {
  const d = church.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: d.name[locale] ?? d.name.pt,
    url,
    address: { '@type': 'PostalAddress', streetAddress: d.address, addressLocality: d.city },
    ...(d.coordinates && {
      geo: { '@type': 'GeoCoordinates', latitude: d.coordinates.lat, longitude: d.coordinates.lng },
    }),
    openingHoursSpecification: d.services.map((s) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${schemaDays[s.day] ?? 'Sunday'}`,
      opens: s.time,
    })),
  };
}
