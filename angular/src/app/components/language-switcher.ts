/**
 * Language switcher (same markup as src/components/global/LanguageSwitcher.astro): links to the
 * SAME page in each locale (route map); if the page isn't translated, links to that locale's home
 * and says so. `dropdown` (header): disclosure button + list (script: angular/src/client/nav.ts).
 * `full`: inline list of names (mobile menu, footer). `compact`: codes.
 */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { localeMeta, type Locale } from '../../../../src/i18n/config';
import type { RouteRef } from '../../../../src/i18n/routes';
import { switcherLinks, useTranslations } from '../../../../src/i18n/utils';
import { Icon } from './icon';

@Component({
  selector: 'lfae-language-switcher',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './language-switcher.css',
  imports: [Icon],
  template: `
    @if (variant() === 'dropdown') {
      <nav [class]="classes()" [attr.aria-label]="t()('lang.label')" data-nav-group>
        <button
          type="button"
          class="lang__toggle"
          aria-expanded="false"
          aria-controls="lang-menu"
          [attr.aria-label]="toggleLabel()"
          data-nav-toggle
        >
          <lfae-icon name="globe" cls="lang__globe" />
          <span aria-hidden="true">{{ code() }}</span>
          <lfae-icon name="chevron-down" cls="nav__chevron" />
        </button>
        <ul class="lang__menu" id="lang-menu" hidden>
          @for (link of links(); track link.locale) {
            <li>
              @if (link.current) {
                <span class="lang__item lang__item--current" aria-current="true">
                  <span [attr.lang]="link.htmlLang">{{ link.label }}</span>
                  <span class="sr-only">({{ t()('lang.current') }})</span>
                </span>
              } @else {
                <a
                  class="lang__item"
                  [href]="link.href"
                  [attr.hreflang]="link.hreflang"
                  [attr.title]="link.fallback ? link.notTranslated : null"
                  [attr.data-lang-link]="link.locale"
                  [attr.data-fallback]="link.fallback ? 'true' : null"
                >
                  <span [attr.lang]="link.htmlLang">{{ link.label }}</span>
                  @if (link.fallback) {
                    <span class="lang__note">{{ t()('lang.notTranslatedShort') }}</span>
                  }
                </a>
              }
            </li>
          }
        </ul>
      </nav>
    } @else {
      <nav [class]="classes()" [attr.aria-label]="navLabel()">
        <ul class="lang__list">
          @for (link of links(); track link.locale) {
            <li>
              @if (link.current) {
                <span class="lang__current" aria-current="true">
                  @if (variant() === 'compact') {
                    <span aria-hidden="true">{{ link.code }}</span>
                    <span class="sr-only" [attr.lang]="link.htmlLang">{{ link.label }}</span>
                    <span class="sr-only">({{ t()('lang.current') }})</span>
                  } @else {
                    <span [attr.lang]="link.htmlLang">{{ link.label }}</span>
                  }
                </span>
              } @else {
                <a
                  class="lang__link"
                  [href]="link.href"
                  [attr.hreflang]="link.hreflang"
                  [attr.aria-label]="variant() === 'compact' ? link.compactLabel : null"
                  [attr.title]="link.fallback ? link.notTranslated : null"
                  [attr.data-lang-link]="link.locale"
                  [attr.data-fallback]="link.fallback ? 'true' : null"
                >
                  <span [attr.lang]="link.htmlLang">{{
                    variant() === 'compact' ? link.code : link.label
                  }}</span>
                  @if (link.fallback) {
                    <span class="lang__note">{{
                      variant() === 'compact'
                        ? t()('lang.fallbackHint')
                        : t()('lang.notTranslatedShort')
                    }}</span>
                  }
                </a>
              }
            </li>
          }
        </ul>
      </nav>
    }
  `,
})
export class LanguageSwitcher {
  readonly locale = input.required<Locale>();
  readonly routeRef = input.required<RouteRef>();
  readonly variant = input<'compact' | 'full' | 'dropdown'>('full');
  /** Landmark name; must differ between switchers on the same page (axe landmark-unique). */
  readonly placement = input<'header' | 'menu' | 'footer'>('header');
  readonly cls = input<string>();

  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly code = computed(() => this.locale().toUpperCase());
  protected readonly classes = computed(() =>
    ['lang', `lang--${this.variant()}`, this.cls()].filter(Boolean).join(' '),
  );
  protected readonly navLabel = computed(() =>
    this.placement() === 'footer' ? this.t()('lang.labelFooter') : this.t()('lang.label'),
  );
  protected readonly toggleLabel = computed(
    () => `${this.code()} — ${this.t()('lang.label')}: ${localeMeta[this.locale()].label}`,
  );
  protected readonly links = computed(() => {
    const t = this.t();
    return switcherLinks(this.routeRef(), this.locale()).map((link) => {
      const code = link.locale.toUpperCase();
      const notTranslated = t('lang.notTranslated', { language: link.label });
      return {
        ...link,
        code,
        htmlLang: localeMeta[link.locale].htmlLang,
        hreflang: localeMeta[link.locale].hreflang,
        notTranslated,
        compactLabel: `${code} — ${
          link.fallback ? notTranslated : t('lang.switchTo', { language: link.label })
        }`,
      };
    });
  });
}
