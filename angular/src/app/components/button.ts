/**
 * Button system (same markup as src/components/ui/Button.astro), as an attribute component so the
 * <a>/<button> belongs to the parent's template too (like Astro, which passes the parent's scope
 * to the element): `<a lfae-button [href]="…" [variant]="'accent'" class="header__give">`.
 * Variants: primary, secondary, inverse, outline-inverse, accent.
 */
import { Component, computed, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'outline-inverse' | 'accent';

@Component({
  selector: 'a[lfae-button], button[lfae-button]',
  styleUrl: './button.css',
  host: { '[class]': 'classes()', '[attr.rel]': "external() ? 'noopener' : null" },
  template: `<ng-content />
    @if (external() && externalLabel()) {
      <span class="sr-only"> {{ externalLabel() }}</span>
    }`,
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<'md' | 'sm'>('md');
  readonly external = input(false);
  readonly externalLabel = input<string>();
  protected readonly classes = computed(() => `btn btn--${this.variant()} btn--${this.size()}`);
}
