/**
 * Mobile menu (<64rem) as a modal <dialog> (same markup as src/components/global/MobileMenu.astro).
 * Behaviour (showModal, focus trap, Esc, focus return): angular/src/client/mobile-menu.ts.
 */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import type { RouteRef } from '../../../../src/i18n/routes';
import { pathTo, useTranslations } from '../../../../src/i18n/utils';
import { isGroup, refId, type NavItem } from '../../../../src/lib/navigation';
import { Button } from './button';
import { Icon } from './icon';
import { LanguageSwitcher } from './language-switcher';

@Component({
  selector: 'lfae-mobile-menu',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './mobile-menu.css',
  imports: [Button, Icon, LanguageSwitcher],
  template: `
    <dialog id="mobile-menu" class="menu surface-inverse" aria-labelledby="mobile-menu-title">
      <div class="menu__top">
        <h2 id="mobile-menu-title" class="menu__title">{{ t()('menu.title') }}</h2>
        <button type="button" class="menu__close" data-menu-close>
          <lfae-icon name="close" />
          <span>{{ t()('menu.close') }}</span>
        </button>
      </div>

      <nav [attr.aria-label]="t()('a11y.mainNav')">
        <ul class="menu__list">
          @for (item of items(); track item.label) {
            @if (item.kind === 'group') {
              <li class="menu__group">
                <h3 class="menu__group-title">{{ item.label }}</h3>
                <ul class="menu__sublist">
                  @for (link of item.links; track link.href) {
                    <li>
                      <a
                        class="menu__link"
                        [href]="link.href"
                        [attr.aria-current]="link.page ? 'page' : null"
                        >{{ link.label }}</a
                      >
                    </li>
                  }
                </ul>
              </li>
            } @else {
              <li>
                <a
                  class="menu__link"
                  [href]="item.href"
                  [attr.aria-current]="item.page ? 'page' : null"
                  >{{ item.label }}</a
                >
              </li>
            }
          }
        </ul>
      </nav>

      <lfae-button [href]="give()" variant="accent" cls="menu__give">{{
        t()('nav.give')
      }}</lfae-button>
      <lfae-language-switcher
        [locale]="locale()"
        [routeRef]="routeRef()"
        variant="full"
        placement="menu"
        cls="menu__lang"
      />
    </dialog>
  `,
})
export class MobileMenu {
  readonly locale = input.required<Locale>();
  readonly routeRef = input.required<RouteRef>();
  readonly nav = input.required<NavItem[]>();

  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly give = computed(() => pathTo('give', this.locale()));
  protected readonly items = computed(() => {
    const current = refId(this.routeRef());
    return this.nav().map((item) =>
      isGroup(item)
        ? {
            kind: 'group' as const,
            label: item.label,
            links: item.links.map((l) => ({ ...l, page: current === l.match })),
          }
        : {
            kind: 'link' as const,
            label: item.label,
            href: item.href,
            page: current === item.match,
          },
    );
  });
}
