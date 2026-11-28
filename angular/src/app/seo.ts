/**
 * <head> SEO at build time (same tags as src/components/global/SeoHead.astro): title, description,
 * robots, canonical, hreflang (+ x-default → pt), Open Graph, Twitter card and JSON-LD.
 */
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { defaultLocale, localeMeta, type Locale } from '../../../src/i18n/config';
import type { RouteRef } from '../../../src/i18n/routes';
import { alternates, localizePath, useTranslations } from '../../../src/i18n/utils';
import type { JsonLd } from '../../../src/lib/jsonld';
import { site } from '../../../src/lib/site';

/** Production origin (override with SITE_URL, as astro.config.ts). Build time only. */
export const siteOrigin = (): URL =>
  new URL(globalThis.process?.env['SITE_URL'] ?? 'https://lifeforall-europe.org');

export interface SeoInput {
  locale: Locale;
  routeRef: RouteRef;
  title: string;
  description: string;
  ogImage?: string | undefined;
  jsonLd?: JsonLd | JsonLd[] | undefined;
  noindex?: boolean | undefined;
  /** false for pages without a canonical URL (404). */
  canonical?: boolean | undefined;
}

@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  apply(input: SeoInput): void {
    const { locale, routeRef, description, jsonLd, noindex = false, canonical = true } = input;
    const ogImage = input.ogImage ?? site.ogImage;
    const t = useTranslations(locale);
    const origin = siteOrigin();
    const abs = (path: string) => new URL(path, origin).href;
    const selfPath = localizePath(routeRef, locale) ?? '/';
    const alts = canonical ? alternates(routeRef) : [];
    const xDefault = canonical ? localizePath(routeRef, defaultLocale) : undefined;
    const fullTitle =
      routeRef.key === 'home' && canonical
        ? `${t('site.name')} — ${t('site.tagline')}`
        : `${input.title} | ${t('site.name')}`;

    this.doc.documentElement.lang = localeMeta[locale].htmlLang;
    this.title.setTitle(fullTitle);
    this.meta.addTag({ name: 'description', content: description });
    if (noindex) this.meta.addTag({ name: 'robots', content: 'noindex' });
    if (canonical) this.link({ rel: 'canonical', href: abs(selfPath) });
    for (const a of alts)
      this.link({ rel: 'alternate', hreflang: localeMeta[a.locale].hreflang, href: abs(a.href) });
    if (xDefault) this.link({ rel: 'alternate', hreflang: 'x-default', href: abs(xDefault) });

    this.meta.addTags([
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: site.name },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:url', content: abs(selfPath) },
      { property: 'og:image', content: abs(ogImage) },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:locale', content: localeMeta[locale].ogLocale },
      ...alts
        .filter((a) => a.locale !== locale)
        .map((a) => ({ property: 'og:locale:alternate', content: localeMeta[a.locale].ogLocale })),
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: abs(ogImage) },
    ]);

    const ldList = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
    for (const ld of ldList) {
      const script = this.doc.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(ld);
      this.doc.head.appendChild(script);
    }
  }

  private link(attrs: Record<string, string>): void {
    const el = this.doc.createElement('link');
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    this.doc.head.appendChild(el);
  }
}
