/**
 * Every page: the layout (header, menus, footer, SEO head) around the page content. The content
 * is still the migration placeholder (heading + spike copy button); the real templates come in
 * phase 4 with the same markup as the Astro site.
 */
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import type { Locale } from '../../../src/i18n/config';
import type { RouteRef } from '../../../src/i18n/routes';
import { homePath, useTranslations, type Translate } from '../../../src/i18n/utils';
import { Layout } from './components/layout';
import { routeRefOf, seoOf } from './page-meta';
import { Seo } from './seo';
import { pageFor } from './site-paths';

@Component({
  selector: 'lfae-page',
  imports: [Layout],
  template: `
    <lfae-layout [locale]="locale" [routeRef]="routeRef">
      <div class="container" [attr.data-not-found]="notFound ? '' : null">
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
      </div>
    </lfae-layout>
  `,
})
export class Page {
  protected readonly locale: Locale;
  protected readonly routeRef: RouteRef;
  protected readonly t: Translate;
  protected readonly heading: string;
  protected readonly notFound: boolean;
  protected readonly showCopy: boolean;
  protected readonly home: string;

  constructor() {
    const segments = inject(ActivatedRoute).snapshot.url.map((s) => s.path);
    const page = pageFor(segments.join('/'));
    if (!page) throw new Error(`No page for /${segments.join('/')}`);
    const seo = seoOf(page);
    this.locale = page.locale;
    this.routeRef = routeRefOf(page);
    this.t = useTranslations(this.locale);
    this.heading = seo.title;
    this.notFound = page.kind === 'notFound';
    this.showCopy = page.kind === 'static' && page.key === 'give';
    this.home = homePath(this.locale);
    inject(Seo).apply(seo);
  }
}
