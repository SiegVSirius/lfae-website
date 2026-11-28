/**
 * Inline brand SVG (logo, watermark crown), like Astro's SVG component imports: the file's <svg>
 * without `xmlns`, plus class / aria-hidden / focusable and the parent's scope attribute. The
 * files come from brand/ via scripts/build-assets.mjs (src/assets/brand/, git-ignored);
 * angular.json loads .svg as text. The host element is removed by the post-build.
 */
import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import crownWatermark from '../../../../src/assets/brand/crown-watermark.svg';
import logoReversed from '../../../../src/assets/brand/lfae-horizontal-reversed.svg';
import { attrs, parentScope } from './scope';

const files = {
  'lfae-horizontal-reversed': logoReversed,
  'crown-watermark': crownWatermark,
} as const;
export type SvgAssetName = keyof typeof files;

/** The root <svg> of `raw` without xmlns attributes, with `extra` attributes appended. */
export function inlineSvg(raw: string, extra: string): string {
  const match = /<svg\b([^>]*)>/.exec(raw);
  if (!match) throw new Error('inlineSvg: no <svg> element');
  const own = (match[1] ?? '').replace(/\s+xmlns(:\w+)?="[^"]*"/g, '');
  return raw.slice(match.index).replace(match[0], `<svg${own}${extra}>`).trim();
}

@Component({
  selector: 'lfae-svg-asset',
  template: '',
  host: { '[innerHTML]': 'html()' },
})
export class SvgAsset {
  readonly name = input.required<SvgAssetName>();
  readonly cls = input.required<string>();
  /** Astro omits aria-hidden when the parent hides a wrapper instead (e.g. EventArt). */
  readonly ariaHidden = input(true);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly scope = parentScope(inject(ElementRef));
  // Trusted build-time files from the brand kit (never user content).
  protected readonly html = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(
      inlineSvg(
        files[this.name()],
        attrs({
          class: this.cls(),
          'aria-hidden': this.ariaHidden() ? 'true' : undefined,
          focusable: 'false',
          ...(this.scope ? { [this.scope]: true } : {}),
        }),
      ),
    ),
  );
}
