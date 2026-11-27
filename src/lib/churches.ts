import type { Translate } from '@/i18n/utils';

export interface Service {
  day: 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
  time: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

/** "Domingo às 10:00" / "Domingo a las 10:00". */
export function serviceLabel(service: Service, t: Translate): string {
  return `${t(`church.day.${service.day}`)} ${t('church.at')} ${service.time}`;
}

/** Google Maps search link for coordinates or an address (no API key). */
export function mapsUrl(address: string, coordinates?: Coordinates): string {
  const query = coordinates ? `${coordinates.lat},${coordinates.lng}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Google Maps directions to the church (opens the app on phones). */
export function googleDirectionsUrl(address: string, coordinates?: Coordinates): string {
  const destination = coordinates ? `${coordinates.lat},${coordinates.lng}` : address;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

/** Apple Maps directions (opens Maps on iPhone/Mac; web fallback elsewhere). */
export function appleDirectionsUrl(address: string, coordinates?: Coordinates): string {
  const destination = coordinates ? `${coordinates.lat},${coordinates.lng}` : address;
  return `https://maps.apple.com/?daddr=${encodeURIComponent(destination)}`;
}
