/**
 * Button system (same markup as src/components/ui/Button.astro): <a> when `href` is set,
 * otherwise <button>. Variants: primary, secondary, inverse, outline-inverse, accent.
 */
import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, ViewEncapsulation } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'outline-inverse' | 'accent';

@Component({
  selector: 'lfae-button',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './button.css',
  imports: [NgTemplateOutlet],
  template: `<ng-template #content><ng-content /></ng-template>
    @if (href(); as href) {
      <a [href]="href" [class]="classes()" [attr.rel]="external() ? 'noopener' : null"
        ><ng-container [ngTemplateOutlet]="content" />
        @if (external() && externalLabel()) {
          <span class="sr-only"> {{ externalLabel() }}</span>
        }
      </a>
    } @else {
      <button type="button" [class]="classes()">
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    }`,
})
export class Button {
  readonly href = input<string>();
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<'md' | 'sm'>('md');
  readonly external = input(false);
  readonly externalLabel = input<string>();
  /** Extra class on the <a>/<button> (the host element is removed by the post-build). */
  readonly cls = input<string>();
  protected readonly classes = computed(() =>
    ['btn', `btn--${this.variant()}`, `btn--${this.size()}`, this.cls()].filter(Boolean).join(' '),
  );
}
