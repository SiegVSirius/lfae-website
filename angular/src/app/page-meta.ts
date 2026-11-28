/**
 * Route reference and SEO data of each page — the same values the Astro templates pass to
 * BaseLayout (title, description, JSON-LD, noindex/canonical for the 404).
 */
import type { Locale } from '../../../src/i18n/config';
import type { RouteRef, StaticRouteKey } from '../../../src/i18n/routes';
import type { UiKey } from '../../../src/i18n/ui/pt';
import { localizePath, useTranslations } from '../../../src/i18n/utils';
import { serviceLabel } from '../../../src/lib/churches';
import { formatDateRange } from '../../../src/lib/events';
import { churchLd, eventLd, organization } from '../../../src/lib/jsonld';
import { localeMeta } from '../../../src/i18n/config';
import { getAllEvents, getChurches, getPage, getPrograms } from './content';
import type { SeoInput } from './seo';
import { siteOrigin } from './seo';
import type { PageRef } from './site-paths';

/** Editable page entry of a route key, if it exists in this locale (as the Astro templates). */
function pageData(id: string, locale: Locale) {
  const entry = getPage(id);
  return entry?.data.title[locale] ? entry.data : undefined;
}

/** Route keys whose title/description come from the `page.<key>.*` UI strings. */
const uiPages: StaticRouteKey[] = ['churches', 'events', 'programs', 'resources'];
/** Route keys with an editable page entry (title/description fall back to UI strings). */
const entryPages: StaticRouteKey[] = ['contact', 'give', 'about', 'beliefs', 'privacy', 'terms'];

export function routeRefOf(page: PageRef): RouteRef {
  switch (page.kind) {
    case 'static':
      return { key: page.key };
    case 'notFound':
      return { key: 'home' };
    case 'church': {
      const c = getChurches().find((x) => x.id === page.id);
      return { key: 'churchDetail', slugs: c?.data.slug ?? { pt: '' }, id: page.id };
    }
    case 'event': {
      const e = getAllEvents().find((x) => x.id === page.id);
      return { key: 'eventDetail', slugs: e?.data.slug ?? { pt: '' }, id: page.id };
    }
    case 'program': {
      const p = getPrograms().find((x) => x.id === page.id);
      return { key: 'programDetail', slugs: p?.data.slug ?? { pt: '' }, id: page.id };
    }
  }
}

export function seoOf(page: PageRef): SeoInput {
  const { locale } = page;
  const t = useTranslations(locale);
  const routeRef = routeRefOf(page);
  const url = () => new URL(localizePath(routeRef, locale) ?? '/', siteOrigin()).href;
  const base = { locale, routeRef };

  switch (page.kind) {
    case 'notFound':
      return {
        ...base,
        title: t('notFound.title'),
        description: t('notFound.description'),
        noindex: true,
        canonical: false,
      };
    case 'church': {
      const church = getChurches().find((c) => c.id === page.id);
      if (!church) throw new Error(`Unknown church ${page.id}`);
      const d = church.data;
      const name = d.name[locale] ?? d.name.pt;
      return {
        ...base,
        title: name,
        description: t('church.seoDescription', {
          name,
          address: d.address,
          services: d.services.map((s) => serviceLabel(s, t)).join(', '),
        }),
        jsonLd: churchLd(church, locale, url()),
      };
    }
    case 'event': {
      const event = getAllEvents().find((e) => e.id === page.id);
      if (!event) throw new Error(`Unknown event ${page.id}`);
      const d = event.data;
      const title = d.title[locale] ?? d.title.pt;
      const when = formatDateRange(d, localeMeta[locale].intl);
      const where = d.location[locale] ?? d.location.pt;
      return {
        ...base,
        title,
        description: d.summary?.[locale] ?? `${title}: ${when}, ${where}.`,
        jsonLd: eventLd(event, locale, url()),
      };
    }
    case 'program': {
      const program = getPrograms().find((p) => p.id === page.id);
      if (!program) throw new Error(`Unknown program ${page.id}`);
      const d = program.data;
      return {
        ...base,
        title: d.title[locale] ?? d.title.pt,
        description: d.summary[locale] ?? d.summary.pt,
      };
    }
    case 'static': {
      const key = page.key;
      if (key === 'home') {
        const data = pageData('home', locale);
        return {
          ...base,
          title: t('page.home.title'),
          description: data?.seoDescription?.[locale] ?? t('page.home.description'),
          jsonLd: organization(siteOrigin().href),
        };
      }
      if (uiPages.includes(key) || !entryPages.includes(key))
        return {
          ...base,
          title: t(`page.${key}.title` as UiKey),
          description: t(`page.${key}.description` as UiKey),
        };
      const data = pageData(key, locale);
      return {
        ...base,
        title: data?.title[locale] ?? t(`page.${key}.title` as UiKey),
        description: data?.seoDescription?.[locale] ?? t(`page.${key}.description` as UiKey),
      };
    }
  }
}
