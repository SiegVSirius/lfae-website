/**
 * Generic content card (same markup as src/components/ui/Card.astro). The title link covers the
 * whole card via a pseudo-element. Projection: `ngProjectAs="[media]"` and `ngProjectAs="[meta]"`
 * for the media/meta slots (the attribute is not rendered), everything else goes to the body.
 */
import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'lfae-card',
  styleUrl: './card.css',
  // No whitespace around the title and the ↗ marker (Astro compresses it away); prettier would
  // put the @if blocks on their own lines, which adds a space.
  template: `<ng-template #link>
      <!-- prettier-ignore -->
      <a class="card__link" [href]="href()" [attr.rel]="external() ? (newTab() ? 'noopener noreferrer' : 'noopener') : null" [attr.target]="newTab() ? '_blank' : null">{{ title() }}@if (external()) {<span aria-hidden="true"> ↗</span>}@if (external() && externalLabel()) {<span class="sr-only"> {{ externalLabel() }}</span>}</a>
    </ng-template>
    <article class="card">
      @if (hasMedia()) {
        <div class="card__media"><ng-content select="[media]" /></div>
      }
      <div class="card__meta"><ng-content select="[meta]" /></div>
      @if (headingLevel() === 3) {
        <h3 class="card__title"><ng-container [ngTemplateOutlet]="link" /></h3>
      } @else {
        <h2 class="card__title"><ng-container [ngTemplateOutlet]="link" /></h2>
      }
      <div class="card__body"><ng-content /></div>
    </article>`,
  imports: [NgTemplateOutlet],
})
export class Card {
  readonly href = input.required<string>();
  readonly title = input.required<string>();
  readonly headingLevel = input<2 | 3>(2);
  readonly external = input(false);
  readonly externalLabel = input<string | undefined>();
  /** Open in a new tab (external resources). The sr-only label must say so. */
  readonly newTab = input(false);
  /** Astro checks `Astro.slots.has('media')`; Angular can't, so the parent says it. */
  readonly hasMedia = input(false);
}
