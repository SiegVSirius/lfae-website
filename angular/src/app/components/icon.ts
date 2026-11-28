/** Small decorative UI icons (stroke, currentColor). Same markup as src/components/ui/Icon.astro. */
import { Component, computed, input, ViewEncapsulation } from '@angular/core';

export type IconName =
  | 'menu'
  | 'close'
  | 'chevron-down'
  | 'map-pin'
  | 'calendar'
  | 'clock'
  | 'copy'
  | 'download'
  | 'external'
  | 'mail'
  | 'phone'
  | 'play'
  | 'globe';

const paths: Record<IconName, string> = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6L6 18',
  'chevron-down': 'M6 9l6 6 6-6',
  'map-pin':
    'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5l3 2',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  play: 'M8 5v14l11-7z',
  globe:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
};

@Component({
  selector: 'lfae-icon',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './icon.css',
  template: `<svg
    [attr.class]="classes()"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path [attr.d]="d()"></path>
  </svg>`,
})
export class Icon {
  readonly name = input.required<IconName>();
  /** Extra class on the <svg> (the host element is removed by the post-build). */
  readonly cls = input<string>();
  protected readonly d = computed(() => paths[this.name()]);
  protected readonly classes = computed(() => ['icon', this.cls()].filter(Boolean).join(' '));
}
