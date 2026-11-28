/**
 * Inline brand SVG (logo, watermark crown), like Astro's SVG component imports: the file's <svg>
 * without `xmlns`, plus class / aria-hidden / focusable. The files come from brand/ via
 * scripts/build-assets.mjs (src/assets/brand/, git-ignored); angular.json loads .svg as text.
 * The host element is removed by the post-build, so the page gets the bare <svg>.
 */
import { Component, computed, inject, input, ViewEncapsulation } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import crownWatermark from '../../../../src/assets/brand/crown-watermark.svg';
import logoReversed from '../../../../src/assets/brand/lfae-horizontal-reversed.svg';

const files = {
  'lfae-horizontal-reversed': logoReversed,
  'crown-watermark': crownWatermark,
} as const;
export type SvgAssetName = keyof typeof files;

const escape = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The root <svg> of `raw` without xmlns attributes, with `attrs` appended. */
export function inlineSvg(raw: string, attrs: Record<string, string>): string {
  const match = /<svg\b([^>]*)>/.exec(raw);
  if (!match) throw new Error('inlineSvg: no <svg> element');
  const own = (match[1] ?? '').replace(/\s+xmlns(:\w+)?="[^"]*"/g, '');
  const extra = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${escape(v)}"`)
    .join('');
  return raw.slice(match.index).replace(match[0], `<svg${own}${extra}>`).trim();
}

@Component({
  selector: 'lfae-svg-asset',
  encapsulation: ViewEncapsulation.None,
  template: '',
  host: { '[innerHTML]': 'html()' },
})
export class SvgAsset {
  readonly name = input.required<SvgAssetName>();
  readonly cls = input.required<string>();
  private readonly sanitizer = inject(DomSanitizer);
  // Trusted build-time files from the brand kit (never user content).
  protected readonly html = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(
      inlineSvg(files[this.name()], {
        class: this.cls(),
        'aria-hidden': 'true',
        focusable: 'false',
      }),
    ),
  );
}
