/**
 * Sticky site header (same markup as src/components/global/Header.astro). Desktop (≥64rem): logo ·
 * main nav with disclosure submenus · language menu · Give. Below 64rem: logo · Give · menu toggle.
 * Submenu script: angular/src/client/nav.ts (inlined by the post-build).
 */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import type { RouteRef } from '../../../../src/i18n/routes';
import { homePath, pathTo, useTranslations } from '../../../../src/i18n/utils';
import { isCurrent, isGroup, refId, type NavItem } from '../../../../src/lib/navigation';
import { Button } from './button';
import { Icon } from './icon';
import { LanguageSwitcher } from './language-switcher';
import { SvgAsset } from './svg-asset';

@Component({
  selector: 'lfae-header',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './header.css',
  imports: [Button, Icon, LanguageSwitcher, SvgAsset],
  template: `
    <header class="header surface-inverse">
      <div class="header__inner container">
        <a class="header__logo" [href]="home()" [attr.aria-label]="t()('a11y.homeLink')">
          <lfae-svg-asset name="lfae-horizontal-reversed" cls="header__logo-img" />
        </a>

        <nav class="header__nav" [attr.aria-label]="t()('a11y.mainNav')">
          <ul class="nav__list">
            @for (item of items(); track item.label) {
              @if (item.kind === 'group') {
                <li class="nav__item nav__group" data-nav-group>
                  <button
                    type="button"
                    [class]="
                      item.current ? 'nav__link nav__toggle is-current' : 'nav__link nav__toggle'
                    "
                    aria-expanded="false"
                    [attr.aria-controls]="'subnav-' + item.id"
                    data-nav-toggle
                  >
                    {{ item.label }}
                    <lfae-icon name="chevron-down" cls="nav__chevron" />
                  </button>
                  <ul class="nav__sub" [id]="'subnav-' + item.id" hidden>
                    @for (link of item.links; track link.href) {
                      <li>
                        <a
                          class="nav__sublink"
                          [href]="link.href"
                          [attr.aria-current]="link.page ? 'page' : null"
                          >{{ link.label }}</a
                        >
                      </li>
                    }
                  </ul>
                </li>
              } @else {
                <li class="nav__item">
                  <a
                    [class]="item.current ? 'nav__link is-current' : 'nav__link'"
                    [href]="item.href"
                    [attr.aria-current]="item.page ? 'page' : null"
                    >{{ item.label }}</a
                  >
                </li>
              }
            }
          </ul>
        </nav>

        <div class="header__actions">
          <lfae-language-switcher
            [locale]="locale()"
            [routeRef]="routeRef()"
            variant="dropdown"
            cls="header__lang"
          />
          <lfae-button [href]="give()" variant="accent" size="sm" cls="header__give">{{
            t()('nav.give')
          }}</lfae-button>
          <button
            type="button"
            class="header__menu-toggle"
            aria-expanded="false"
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            data-menu-open
          >
            <lfae-icon name="menu" />
            <span class="header__menu-label">{{ t()('menu.title') }}</span>
          </button>
        </div>
      </div>
    </header>
  `,
})
export class Header {
  readonly locale = input.required<Locale>();
  readonly routeRef = input.required<RouteRef>();
  readonly nav = input.required<NavItem[]>();

  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly home = computed(() => homePath(this.locale()));
  protected readonly give = computed(() => pathTo('give', this.locale()));
  /** Nav items with "current" flags resolved (template-friendly, discriminated by `kind`). */
  protected readonly items = computed(() => {
    const current = refId(this.routeRef());
    return this.nav().map((item) =>
      isGroup(item)
        ? {
            kind: 'group' as const,
            label: item.label,
            id: item.id,
            current: item.match.some((m) => isCurrent(m, current)),
            links: item.links.map((l) => ({ ...l, page: current === l.match })),
          }
        : {
            kind: 'link' as const,
            label: item.label,
            href: item.href,
            current: isCurrent(item.match, current),
            page: current === item.match,
          },
    );
  });
}
