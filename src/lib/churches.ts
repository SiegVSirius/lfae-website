import type { Translate } from '@/i18n/utils';

export interface Service {
  day: 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
  time: string;
}

/** "Domingo às 10:00" / "Domingo a las 10:00". */
export function serviceLabel(service: Service, t: Translate): string {
  return `${t(`church.day.${service.day}`)} ${t('church.at')} ${service.time}`;
}

/** Google Maps link for coordinates or an address (no API key, opens in Maps). */
export function mapsUrl(address: string, coordinates?: { lat: number; lng: number }): string {
  const query = coordinates ? `${coordinates.lat},${coordinates.lng}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
