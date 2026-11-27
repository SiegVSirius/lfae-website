/**
 * Route map — the single source of truth for every URL on the site.
 * Slugs follow DECISIONS.md §11 / brief §4. A locale missing from an entry means
 * "this page doesn't exist in that locale yet" (the language switcher then falls back).
 */
import type { Localized } from './config';

/** Path segments per locale (without the locale prefix, without slashes at the ends). */
export type LocalizedSegments = Localized<string>;

export const staticRoutes = {
  home: { pt: '', es: '' },
  about: { pt: 'sobre-nos', es: 'sobre-nosotros' },
  beliefs: { pt: 'sobre-nos/cremos', es: 'sobre-nosotros/creencias' },
  churches: { pt: 'igrejas', es: 'iglesias' },
  events: { pt: 'eventos', es: 'eventos' },
  // Shown as «Ferramentas / Herramientas» and «Ofertar / Ofrendar» (DECISIONS §20); the route keys
  // stay `programs` / `give`. Old /programas/ and /doar/ URLs redirect (public/_redirects).
  programs: { pt: 'ferramentas', es: 'herramientas' },
  resources: { pt: 'recursos', es: 'recursos' },
  give: { pt: 'ofertar', es: 'ofrendar' },
  contact: { pt: 'contacto', es: 'contacto' },
  privacy: { pt: 'politica-de-privacidade', es: 'politica-de-privacidad' },
  terms: { pt: 'termos-de-servico', es: 'terminos-de-servicio' },
} as const satisfies Record<string, LocalizedSegments>;

export type StaticRouteKey = keyof typeof staticRoutes;

/** Detail routes whose last segment comes from a content entry's localized `slug`. */
export const dynamicRoutes = {
  churchDetail: { parent: 'churches', collection: 'churches' },
  eventDetail: { parent: 'events', collection: 'events' },
  programDetail: { parent: 'programs', collection: 'programs' },
} as const satisfies Record<string, { parent: StaticRouteKey; collection: string }>;

export type DynamicRouteKey = keyof typeof dynamicRoutes;
export type RouteKey = StaticRouteKey | DynamicRouteKey;

/** Localized slugs of a content entry (same shape as content `slug` fields). */
export type LocalizedSlugs = Localized<string>;

/** A reference to one logical page, independent of locale. */
export type RouteRef =
  { key: StaticRouteKey } | { key: DynamicRouteKey; slugs: LocalizedSlugs; id: string };

export function isDynamicRef(
  ref: RouteRef,
): ref is { key: DynamicRouteKey; slugs: LocalizedSlugs; id: string } {
  return ref.key in dynamicRoutes;
}
