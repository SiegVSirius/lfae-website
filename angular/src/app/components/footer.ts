/**
 * Footer (same markup as src/components/global/Footer.astro). Columns: brand · Visit (churches) ·
 * Explore · About · Follow · Partners; bottom legal line; one watermark crown.
 */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { localeMeta, type Locale } from '../../../../src/i18n/config';
import type { RouteRef } from '../../../../src/i18n/routes';
import { homePath, localizePath, pathTo, useTranslations } from '../../../../src/i18n/utils';
import type { ChurchData } from '../../../../src/lib/contentSchema';
import type { NavLink } from '../../../../src/lib/navigation';
import { site } from '../../../../src/lib/site';
import type { Entry } from '../content';
import { Button } from './button';
import { ExternalLink } from './external-link';
import { LanguageSwitcher } from './language-switcher';
import { SvgAsset } from './svg-asset';

@Component({
  selector: 'lfae-footer',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './footer.css',
  imports: [Button, ExternalLink, LanguageSwitcher, SvgAsset],
  template: `
    <footer class="footer surface-inverse surface-textured surface-textured--plain-start">
      <lfae-svg-asset name="crown-watermark" cls="footer__watermark" />
      <div class="container footer__inner">
        @if (showVisitBand()) {
          <section class="footer__visit" aria-labelledby="footer-visit-title">
            <div>
              <h2 id="footer-visit-title" class="footer__visit-title">
                {{ t()('footer.visitBandTitle') }}
              </h2>
              <p class="footer__visit-text">{{ t()('church.citiesList', { cities: cities() }) }}</p>
            </div>
            <lfae-button [href]="path('churches')" variant="inverse">{{
              t()('page.home.ctaChurches')
            }}</lfae-button>
          </section>
        }
        <div class="footer__brand">
          <a class="footer__logo" [href]="home()" [attr.aria-label]="t()('a11y.homeLink')">
            <lfae-svg-asset name="lfae-horizontal-reversed" cls="footer__logo-img" />
          </a>
          <p class="footer__about">{{ t()('footer.about') }}</p>
        </div>

        <nav class="footer__nav" [attr.aria-label]="t()('a11y.footerNav')">
          <div class="footer__col">
            <h2 class="footer__heading">{{ t()('footer.visit') }}</h2>
            <ul>
              @for (l of churchLinks(); track l.href) {
                <li>
                  <a [href]="l.href">{{ l.label }}</a>
                </li>
              }
              <li>
                <a [href]="path('churches')">{{ t()('footer.allChurches') }}</a>
              </li>
            </ul>
          </div>
          <div class="footer__col">
            <h2 class="footer__heading">{{ t()('footer.explore') }}</h2>
            <ul>
              <li>
                <a [href]="path('events')">{{ t()('nav.events') }}</a>
              </li>
              <li>
                <a [href]="path('programs')">{{ t()('nav.programs') }}</a>
              </li>
              @for (l of programLinks(); track l.href) {
                <li>
                  <a [href]="l.href">{{ l.label }}</a>
                </li>
              }
              <li>
                <a [href]="path('resources')">{{ t()('nav.resources') }}</a>
              </li>
            </ul>
          </div>
          <div class="footer__col">
            <h2 class="footer__heading">{{ t()('footer.aboutHeading') }}</h2>
            <ul>
              <li>
                <a [href]="path('about')">{{ t()('nav.aboutUs') }}</a>
              </li>
              <li>
                <a [href]="path('beliefs')">{{ t()('nav.beliefs') }}</a>
              </li>
              <li>
                <a [href]="path('contact')">{{ t()('nav.contact') }}</a>
              </li>
              <li>
                <a [href]="path('give')">{{ t()('nav.give') }}</a>
              </li>
            </ul>
          </div>
          <div class="footer__col">
            <h2 class="footer__heading">{{ t()('footer.follow') }}</h2>
            <ul>
              <li>
                <lfae-external-link [href]="social.youtube" [locale]="locale()">{{
                  t()('social.youtube')
                }}</lfae-external-link>
              </li>
              <li>
                <lfae-external-link [href]="social.spotify" [locale]="locale()">{{
                  t()('social.spotify')
                }}</lfae-external-link>
              </li>
              <li>
                <lfae-external-link [href]="social.instagram" [locale]="locale()">{{
                  t()('social.instagram')
                }}</lfae-external-link>
              </li>
            </ul>
            <h2 class="footer__heading footer__heading--spaced">{{ t()('footer.partners') }}</h2>
            <ul>
              <li>
                <lfae-external-link [href]="partners.arvore" [locale]="locale()">{{
                  t()('partner.arvore')
                }}</lfae-external-link>
              </li>
              <li>
                <lfae-external-link [href]="partners.ivpt" [locale]="locale()">{{
                  t()('partner.ivpt')
                }}</lfae-external-link>
              </li>
            </ul>
          </div>
        </nav>

        <div class="footer__bottom">
          <p class="footer__legal">
            {{ t()('footer.copyright', { year }) }} · {{ t()('site.legalLine') }}
          </p>
          <ul class="footer__legal-links">
            <li>
              <a [href]="path('privacy')">{{ t()('nav.privacy') }}</a>
            </li>
            <li>
              <a [href]="path('terms')">{{ t()('nav.terms') }}</a>
            </li>
          </ul>
          <lfae-language-switcher
            [locale]="locale()"
            [routeRef]="routeRef()"
            variant="full"
            placement="footer"
          />
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly locale = input.required<Locale>();
  readonly routeRef = input.required<RouteRef>();
  readonly churches = input.required<Entry<ChurchData>[]>();
  readonly programLinks = input.required<NavLink[]>();

  protected readonly social = site.social;
  protected readonly partners = site.partners;
  /** Build year (the site is rebuilt every night). */
  protected readonly year = new Date().getFullYear();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly home = computed(() => homePath(this.locale()));
  protected readonly path = (key: Parameters<typeof pathTo>[0]) => pathTo(key, this.locale());
  /** "Visit us on a Sunday" band: not on Home or church pages, which already show the churches. */
  protected readonly showVisitBand = computed(
    () =>
      !['home', 'churches', 'churchDetail'].includes(this.routeRef().key) &&
      this.churches().length > 0,
  );
  protected readonly cities = computed(() =>
    new Intl.ListFormat(localeMeta[this.locale()].intl, { type: 'conjunction' }).format(
      this.churches().map((c) => c.data.city),
    ),
  );
  protected readonly churchLinks = computed(() =>
    this.churches().flatMap((c) => {
      const href = localizePath(
        { key: 'churchDetail', slugs: c.data.slug, id: c.id },
        this.locale(),
      );
      const label = c.data.name[this.locale()];
      return href && label ? [{ href, label }] : [];
    }),
  );
}
