/**
 * Astro passes the parent component's scope attribute to the elements of SVG imports and of
 * <Picture> (they spread their props). Our equivalents render trusted build-time markup through
 * innerHTML, which gets no Angular scope; this copies the parent's `_ngcontent-…` attribute (Angular
 * puts it on the component's host element) so the parent's scoped CSS matches as in Astro.
 */
import type { ElementRef } from '@angular/core';

/** The parent's emulated-encapsulation attribute on a component host, if any. */
export function parentScope(host: ElementRef<HTMLElement>): string | undefined {
  const attrs = host.nativeElement.attributes;
  for (let i = 0; i < attrs.length; i += 1) {
    const name = attrs[i]?.name;
    if (name?.startsWith('_ngcontent-')) return name;
  }
  return undefined;
}

const escape = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** ` name="value"` pairs; `true` → bare attribute, `undefined` → omitted. */
export function attrs(values: Record<string, string | true | undefined>): string {
  return Object.entries(values)
    .flatMap(([k, v]) =>
      v === undefined ? [] : [v === true ? ` ${k}=""` : ` ${k}="${escape(v)}"`],
    )
    .join('');
}
