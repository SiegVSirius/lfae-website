/**
 * Page shell (same markup as src/layouts/BaseLayout.astro): skip link, sticky header, mobile
 * menu, <main id="main">, footer. Static <head> parts are in angular/src/index.html; SEO tags
 * come from the Seo service.
 */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import type { RouteRef } from '../../../../src/i18n/routes';
import { useTranslations } from '../../../../src/i18n/utils';
import { mainNav, programLinks } from '../../../../src/lib/navigation';
import { getChurches, getPrograms } from '../content';
import { Footer } from './footer';
import { Header } from './header';
import { MobileMenu } from './mobile-menu';

@Component({
  selector: 'lfae-layout',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './layout.css',
  imports: [Footer, Header, MobileMenu],
  template: `
    <a class="skip-link" href="#main">{{ t()('a11y.skipToContent') }}</a>
    <lfae-header [locale]="locale()" [routeRef]="routeRef()" [nav]="nav()" />
    <lfae-mobile-menu [locale]="locale()" [routeRef]="routeRef()" [nav]="nav()" />
    <main id="main" tabindex="-1">
      <ng-content />
    </main>
    <lfae-footer
      [locale]="locale()"
      [routeRef]="routeRef()"
      [churches]="churches()"
      [programLinks]="programLinks()"
    />
  `,
})
export class Layout {
  readonly locale = input.required<Locale>();
  readonly routeRef = input.required<RouteRef>();

  protected readonly t = computed(() => useTranslations(this.locale()));
  private readonly programs = computed(() => getPrograms(this.locale()));
  protected readonly churches = computed(() => getChurches(this.locale()));
  protected readonly nav = computed(() => mainNav(this.locale(), this.programs()));
  protected readonly programLinks = computed(() => programLinks(this.programs(), this.locale()));
}
