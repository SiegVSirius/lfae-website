/**
 * Locale configuration. To add a locale (e.g. `en`, `de`):
 *   1. add it to `locales` and `localeMeta` below,
 *   2. add `src/i18n/ui/<locale>.ts`,
 *   3. add its slugs in `routes.ts`,
 *   4. add the locale key in `localized()` in `src/lib/contentSchema.ts` and translate content.
 * Routes, templates and components need no changes.
 */
export const locales = ['pt', 'es'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale = 'pt' satisfies Locale;

/**
 * A value per locale: the default locale is required, others are optional (missing = not
 * translated yet). Same shape as localized content fields.
 */
export type Localized<T> = { [L in typeof defaultLocale]: T } & {
  [L in Exclude<Locale, typeof defaultLocale>]?: T | undefined;
};

export interface LocaleMeta {
  /** Name of the language in that language (shown in the switcher). */
  label: string;
  /** Value for <html lang> and `lang` attributes. */
  htmlLang: string;
  /** Value for hreflang alternates. */
  hreflang: string;
  /** Open Graph locale. */
  ogLocale: string;
  /** URL prefix ('' for the default locale at the root). */
  prefix: string;
  /** Locale used for Intl date formatting. */
  intl: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  pt: {
    label: 'Português',
    htmlLang: 'pt-PT',
    hreflang: 'pt',
    ogLocale: 'pt_PT',
    prefix: '',
    intl: 'pt-PT',
  },
  es: {
    label: 'Español',
    htmlLang: 'es-ES',
    hreflang: 'es',
    ogLocale: 'es_ES',
    prefix: 'es',
    intl: 'es-ES',
  },
};

/** Time zone used to decide whether an event has ended (all churches are in WET/CET). */
export const siteTimeZone = 'Europe/Lisbon';

export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? '');
}
