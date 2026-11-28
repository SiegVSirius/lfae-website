/** Link to another site: visible ↗ marker + screen-reader text, rel="noopener", same tab. */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';

@Component({
  selector: 'lfae-external-link',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './external-link.css',
  template: `<a [href]="href()" rel="noopener" [class]="classes()"
    ><ng-content /><span class="external__icon" aria-hidden="true"> ↗ </span
    ><span class="sr-only">{{ label() }}</span></a
  >`,
})
export class ExternalLink {
  readonly href = input.required<string>();
  readonly locale = input.required<Locale>();
  readonly cls = input<string>();
  protected readonly classes = computed(() => ['external', this.cls()].filter(Boolean).join(' '));
  protected readonly label = computed(() => useTranslations(this.locale())('a11y.externalSite'));
}
