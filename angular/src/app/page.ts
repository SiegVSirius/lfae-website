/**
 * Spike page (migration phase 1): proves prerendering from the route map, <html lang>, <title>,
 * meta description, localized 404 and one vanilla client script ([data-copy]). Real templates
 * come in later phases with the same markup as the Astro site.
 */
import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { localeMeta } from '../../../src/i18n/config';
import type { UiKey } from '../../../src/i18n/ui/pt';
import { homePath, useTranslations } from '../../../src/i18n/utils';
import type { Translate } from '../../../src/i18n/utils';
import { getAllEvents, getChurches, getPrograms } from './content';
import { pageFor, type PageRef } from './site-paths';

/** Spike heading: the page title in its locale. */
function headingOf(page: PageRef, t: Translate): string {
  const l = page.locale;
  switch (page.kind) {
    case 'notFound':
      return t('notFound.title');
    case 'static':
      return t(titleKeys[page.key] ?? 'site.name');
    case 'church': {
      const name = getChurches().find((c) => c.id === page.id)?.data.name;
      return name?.[l] ?? name?.pt ?? '';
    }
    case 'event': {
      const title = getAllEvents().find((e) => e.id === page.id)?.data.title;
      return title?.[l] ?? title?.pt ?? '';
    }
    case 'program': {
      const title = getPrograms().find((p) => p.id === page.id)?.data.title;
      return title?.[l] ?? title?.pt ?? '';
    }
  }
}

const titleKeys: Record<string, UiKey> = {
  home: 'site.name',
  about: 'nav.aboutUs',
  beliefs: 'nav.beliefs',
  churches: 'nav.churches',
  events: 'nav.events',
  programs: 'nav.programs',
  resources: 'nav.resources',
  give: 'nav.give',
  contact: 'nav.contact',
  privacy: 'nav.privacy',
  terms: 'nav.terms',
};

@Component({
  selector: 'lfae-page',
  template: `
    <a class="skip-link" href="#main">{{ t('a11y.skipToContent') }}</a>
    <main id="main" tabindex="-1" [attr.data-not-found]="notFound ? '' : null">
      <h1>{{ heading }}</h1>
      @if (notFound) {
        <p>{{ t('notFound.description') }}</p>
        <a [href]="home">{{ t('notFound.home') }}</a>
      }
      @if (showCopy) {
        <p>
          IBAN: PT50 0045 8700 4040 4735 3284 8
          <span class="copy">
            <button
              type="button"
              class="copy__btn"
              data-copy="PT50 0045 8700 4040 4735 3284 8"
              [attr.data-copied]="t('copy.done', { label: 'IBAN' })"
              [attr.data-failed]="t('copy.failed')"
              hidden
            >
              {{ t('copy.action', { label: 'IBAN' }) }}
            </button>
            <span class="copy__status" role="status" aria-live="polite"></span>
          </span>
        </p>
      }
    </main>
  `,
})
export class Page {
  protected readonly t;
  protected readonly heading: string;
  protected readonly notFound: boolean;
  protected readonly showCopy: boolean;
  protected readonly home: string;

  constructor() {
    const segments = inject(ActivatedRoute).snapshot.url.map((s) => s.path);
    const page = pageFor(segments.join('/'));
    if (!page) throw new Error(`No page for /${segments.join('/')}`);
    const locale = page.locale;
    this.t = useTranslations(locale);
    this.notFound = page.kind === 'notFound';
    this.showCopy = page.kind === 'static' && page.key === 'give';
    this.home = homePath(locale);
    this.heading = headingOf(page, this.t);

    inject(DOCUMENT).documentElement.lang = localeMeta[locale].htmlLang;
    inject(Title).setTitle(`${this.heading} | ${this.t('site.name')}`);
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: this.t('site.description') });
    if (this.notFound) meta.updateTag({ name: 'robots', content: 'noindex' });
  }
}
