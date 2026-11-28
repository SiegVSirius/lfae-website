/**
 * Default event pictures per city (DECISIONS §20). An event without its own image shows the
 * picture of its `artwork` city, or else of its host church's city. Photos: Wikimedia Commons,
 * downloaded by scripts/fetch-event-art.mjs, credited from credits.json.
 */
import type { ImageMetadata } from 'astro';
import credits from '../assets/images/events/credits.json';
import { eventArtCity, type EventArtCity } from './eventArtCity';

export { eventArtCities, type EventArtCity } from './eventArtCity';

export interface EventArtPhoto {
  image: ImageMetadata;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/events/*.jpg', {
  eager: true,
});
const creditList = credits as Record<string, Omit<EventArtPhoto, 'image'> | undefined>;

/**
 * The default picture for an event, or undefined (→ brand panel). `code` has no picture until the
 * CODE logo is supplied (brand/), so CODE events keep the brand panel for now.
 */
export function eventArtPhoto(
  artwork: EventArtCity | undefined,
  churchId: string | undefined,
): EventArtPhoto | undefined {
  const city = eventArtCity(artwork, churchId);
  if (!city) return undefined;
  const image = images[`/src/assets/images/events/${city}.jpg`]?.default;
  const credit = creditList[city];
  return image && credit ? { image, ...credit } : undefined;
}
