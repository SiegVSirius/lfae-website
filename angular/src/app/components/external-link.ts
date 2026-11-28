/**
 * Link to another site (same markup as src/components/ui/ExternalLink.astro): visible ↗ marker +
 * screen-reader text, rel="noopener", same tab. Attribute component, so the <a> also belongs to
 * the parent's template (Astro passes the parent's scope to it): `<a lfae-external-link href="…">`.
 */
import { Component, computed, input } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';

@Component({
  selector: 'a[lfae-external-link]',
  styleUrl: './external-link.css',
  host: { class: 'external', rel: 'noopener' },
  template: `<ng-content /><span class="external__icon" aria-hidden="true"> ↗ </span
    ><span class="sr-only">{{ label() }}</span>`,
})
export class ExternalLink {
  readonly locale = input.required<Locale>();
  protected readonly label = computed(() => useTranslations(this.locale())('a11y.externalSite'));
}
