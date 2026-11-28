/**
 * Default event picture cities (DECISIONS §20). Framework-free (used by the content schemas and the
 * Angular build); the pictures themselves are resolved in eventArt.ts.
 */
export const eventArtCities = [
  'valencia',
  'barcelona',
  'madrid',
  'porto',
  'vaihingen',
  'code',
] as const;
export type EventArtCity = (typeof eventArtCities)[number];

/** Host church (entry ID) → picture city. Churches without one use the brand panel. */
const byChurch: Record<string, EventArtCity> = {
  madrid: 'madrid',
  barcelona: 'barcelona',
  valencia: 'valencia',
  porto: 'porto',
  kleinglattbach: 'vaihingen',
  'torres-vedras': 'code',
};

/** The picture city of an event: its `artwork` field, else its host church's city. */
export function eventArtCity(
  artwork: EventArtCity | undefined,
  churchId: string | undefined,
): EventArtCity | undefined {
  return artwork ?? (churchId ? byChurch[churchId] : undefined);
}
