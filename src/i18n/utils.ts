import { defaultLocale, localeMeta, locales, type Locale, type Localized } from './config';
import {
  dynamicRoutes,
  isDynamicRef,
  staticRoutes,
  type LocalizedSegments,
  type RouteRef,
  type StaticRouteKey,
} from './routes';
import { es } from './ui/es';
import { pt, type UiKey, type UiStrings } from './ui/pt';

const dictionaries: Record<Locale, UiStrings> = { pt, es };

/** Returns a translator for one locale: `t('nav.churches')`, `t('lang.switchTo', { language })`. */
export function useTranslations(locale: Locale) {
  const dict = dictionaries[locale];
  return (key: UiKey, vars?: Record<string, string | number>): string => {
    const template = dict[key];
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match,
    );
  };
}
export type Translate = ReturnType<typeof useTranslations>;

/** Builds a root-relative path with a trailing slash: ('es', 'eventos') → '/es/eventos/'. */
function joinPath(...parts: (string | undefined)[]): string {
  const clean = parts
    .flatMap((p) => (p ?? '').split('/'))
    .filter((p) => p.length > 0)
    .join('/');
  return clean ? `/${clean}/` : '/';
}

/** Path of a logical page in a locale, or `undefined` if it doesn't exist in that locale. */
export function localizePath(ref: RouteRef, locale: Locale): string | undefined {
  const prefix = localeMeta[locale].prefix;
  if (isDynamicRef(ref)) {
    const parentSegments: LocalizedSegments = staticRoutes[dynamicRoutes[ref.key].parent];
    const parent = parentSegments[locale];
    const slug = ref.slugs[locale];
    if (parent === undefined || slug === undefined) return undefined;
    return joinPath(prefix, parent, slug);
  }
  const segments: LocalizedSegments = staticRoutes[ref.key];
  const segment = segments[locale];
  return segment === undefined ? undefined : joinPath(prefix, segment);
}

/** Path of a static page, falling back to the locale's home if the page isn't available. */
export function pathTo(key: StaticRouteKey, locale: Locale): string {
  return localizePath({ key }, locale) ?? homePath(locale);
}

export function homePath(locale: Locale): string {
  return joinPath(localeMeta[locale].prefix);
}

export interface Alternate {
  locale: Locale;
  href: string;
}

/** Every locale in which this page exists (used for hreflang). */
export function alternates(ref: RouteRef): Alternate[] {
  return locales.flatMap((locale) => {
    const href = localizePath(ref, locale);
    return href ? [{ locale, href }] : [];
  });
}

export interface SwitcherLink {
  locale: Locale;
  label: string;
  href: string;
  current: boolean;
  /** True when the page has no translation and the link goes to that locale's home. */
  fallback: boolean;
}

/** Links for the language switcher: the same page in each locale, or that locale's home. */
export function switcherLinks(ref: RouteRef, currentLocale: Locale): SwitcherLink[] {
  return locales.map((locale) => {
    const href = localizePath(ref, locale);
    return {
      locale,
      label: localeMeta[locale].label,
      href: href ?? homePath(locale),
      current: locale === currentLocale,
      fallback: href === undefined,
    };
  });
}

/** Picks the value for a locale from a localized field (`{ pt, es? }`). */
export function localized<T>(field: Localized<T> | undefined, locale: Locale): T | undefined {
  return field?.[locale];
}

/** Same as `localized`, but falls back to the default locale (for non-critical labels only). */
export function localizedOrDefault<T>(field: Localized<T>, locale: Locale): T {
  return field[locale] ?? field[defaultLocale];
}

export { defaultLocale, localeMeta, locales, type Locale };
