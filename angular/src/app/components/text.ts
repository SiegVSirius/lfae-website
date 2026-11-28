/**
 * Markdown text (same markup as src/components/ui/Prose.astro and Faq.astro). The HTML comes from
 * src/lib/markdown.ts at build time, from the site's own content, with raw HTML already dropped;
 * it is trusted here in one place so Angular's sanitizer keeps heading ids (table of contents),
 * rel attributes and screen-reader text.
 */
import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import type { Locale, Localized } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';
import { renderMarkdown } from '../../../../src/lib/markdown';
import { Icon } from './icon';

function useMarkdown() {
  const sanitizer = inject(DomSanitizer);
  return (text: string | undefined, locale: Locale): SafeHtml | undefined => {
    const html = renderMarkdown(text, useTranslations(locale)('a11y.externalSite'));
    return html ? sanitizer.bypassSecurityTrustHtml(html) : undefined;
  };
}

/** Editable long text (Markdown) with readable typography. Renders nothing for empty text. */
@Component({
  selector: 'lfae-prose',
  styleUrl: './prose.css',
  template: `@if (html(); as html) {
    <div [class]="cls() ? 'prose ' + cls() : 'prose'" [innerHTML]="html"></div>
  }`,
})
export class Prose {
  readonly text = input.required<string | undefined>();
  readonly locale = input.required<Locale>();
  readonly cls = input<string>();
  private readonly markdown = useMarkdown();
  protected readonly html = computed(() => this.markdown(this.text(), this.locale()));
}

/** FAQ accordion with native <details>/<summary>: keyboard and screen-reader friendly, no JS. */
@Component({
  selector: 'lfae-faq',
  styleUrl: './faq.css',
  imports: [Icon],
  template: `@if (visible().length > 0) {
    <section class="faq" [attr.aria-labelledby]="id() + '-title'" data-faq>
      <h2 [id]="id() + '-title'" class="faq__title">{{ title() ?? t()('faq.title') }}</h2>
      @for (item of visible(); track $index) {
        <details class="faq__item">
          <summary class="faq__q">
            <span>{{ item.question }}</span>
            <lfae-icon name="chevron-down" cls="faq__icon" />
          </summary>
          <div class="faq__a prose" [innerHTML]="item.answer"></div>
        </details>
      }
    </section>
  }`,
})
export class Faq {
  readonly locale = input.required<Locale>();
  readonly items = input.required<{ question: Localized<string>; answer: Localized<string> }[]>();
  readonly id = input('faq');
  readonly title = input<string | undefined>();
  private readonly markdown = useMarkdown();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly visible = computed(() => {
    const l = this.locale();
    return this.items()
      .filter((i) => i.question[l] && i.answer[l])
      .map((i) => ({ question: i.question[l] ?? '', answer: this.markdown(i.answer[l], l) ?? '' }));
  });
}
