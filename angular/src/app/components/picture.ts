/**
 * Responsive <picture> from the image build manifest (scripts/build-images.ts), with the markup
 * Astro's <Picture> produces: AVIF and WebP <source>s, fallback <img> with src/srcset/sizes,
 * loading, decoding="async", width/height, class, and the parent's scope attribute.
 */
import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { srcset, type ImageManifest, type ImagePreset } from '../../../../src/lib/imagePresets';
import manifestJson from '../../generated/images.json';
import { attrs, parentScope } from './scope';

const manifest = manifestJson as unknown as ImageManifest;

@Component({
  selector: 'lfae-picture',
  template: '',
  host: { '[innerHTML]': 'html()' },
})
export class Picture {
  /** Repo-relative source path, as in content.json (e.g. `src/assets/images/x.jpeg`). */
  readonly src = input.required<string>();
  readonly preset = input.required<ImagePreset>();
  readonly alt = input('');
  readonly sizes = input.required<string>();
  readonly loading = input<'lazy' | 'eager'>('lazy');
  readonly fetchpriority = input<'high' | 'auto'>();
  /** Class on the <img>. */
  readonly cls = input<string>();
  private readonly sanitizer = inject(DomSanitizer);
  private readonly scope = parentScope(inject(ElementRef));

  protected readonly html = computed<SafeHtml>(() => {
    const image = manifest[this.src()]?.[this.preset()];
    if (!image) throw new Error(`No processed image for ${this.src()} (${this.preset()})`);
    const scope = this.scope ? { [this.scope]: true as const } : {};
    const sources = image.sources
      .map(
        (s) => `<source${attrs({ srcset: srcset(s.srcset), type: s.type, sizes: this.sizes() })}>`,
      )
      .join('');
    const img = `<img${attrs({
      src: image.fallback.src,
      srcset: srcset(image.fallback.srcset),
      alt: this.alt(),
      sizes: this.sizes(),
      loading: this.loading(),
      fetchpriority: this.fetchpriority(),
      ...scope,
      decoding: 'async',
      width: String(image.width),
      height: String(image.height),
      class: this.cls(),
    })}>`;
    // Trusted: paths and numbers from the build manifest, alt text escaped by attrs().
    return this.sanitizer.bypassSecurityTrustHtml(
      `<picture${attrs(scope)}>${sources}${img}</picture>`,
    );
  });
}
