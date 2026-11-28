/**
 * Small presentational components with the markup of their Astro counterparts:
 * PageHeader, SectionHeader, EmptyState, Badge, Breadcrumbs, CardGrid (src/components/…).
 */
import { Component, computed, input } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';

/** Small status label. Never colour-only: always text. */
@Component({
  selector: 'lfae-badge',
  styleUrl: './badge.css',
  template: `<span [class]="'badge badge--' + tone()"><ng-content /></span>`,
})
export class Badge {
  readonly tone = input<'neutral' | 'positive' | 'muted'>('neutral');
}

/** Page title block: the page's single <h1>, optional intro and placeholder notice. */
@Component({
  selector: 'lfae-page-header',
  styleUrl: './page-header.css',
  imports: [Badge],
  template: `<section class="page-header">
    <div class="container">
      @if (sample()) {
        <lfae-badge>{{ t()('sample.badge') }}</lfae-badge>
      }
      <h1 class="page-header__title">{{ title() }}</h1>
      @if (intro()) {
        <p class="page-header__intro">{{ intro() }}</p>
      }
      @if (placeholder()) {
        <p class="page-header__notice" role="note">{{ t()('placeholder.notice') }}</p>
      }
    </div>
  </section>`,
})
export class PageHeader {
  readonly locale = input.required<Locale>();
  readonly title = input.required<string>();
  readonly intro = input<string | undefined>();
  readonly placeholder = input(false);
  readonly sample = input(false);
  protected readonly t = computed(() => useTranslations(this.locale()));
}

/** Section title (h2) with optional lead text and a "see all" link aligned to the end. */
@Component({
  selector: 'lfae-section-header',
  styleUrl: './section-header.css',
  template: `<div class="section-header">
    <div class="section-header__text">
      <h2 [id]="id()" class="section-header__title">{{ title() }}</h2>
      @if (lead()) {
        <p class="section-header__lead">{{ lead() }}</p>
      }
    </div>
    @if (link(); as link) {
      <a class="section-header__link" [href]="link.href"
        >{{ link.label }}<span aria-hidden="true"> →</span></a
      >
    }
  </div>`,
})
export class SectionHeader {
  readonly id = input.required<string>();
  readonly title = input.required<string>();
  readonly lead = input<string | undefined>();
  readonly link = input<{ href: string; label: string } | undefined>();
}

/** Friendly empty state (e.g. no upcoming events), with optional actions projected inside. */
@Component({
  selector: 'lfae-empty-state',
  styleUrl: './empty-state.css',
  template: `<div class="empty" data-empty-state>
    @if (headingLevel() === 3) {
      <h3 class="empty__title">{{ title() }}</h3>
    } @else {
      <h2 class="empty__title">{{ title() }}</h2>
    }
    @if (text()) {
      <p class="empty__text">{{ text() }}</p>
    }
    <div class="empty__actions"><ng-content /></div>
  </div>`,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly text = input<string | undefined>();
  readonly headingLevel = input<2 | 3>(2);
}

/** Breadcrumb trail for detail pages. The last item is the current page (no link). */
@Component({
  selector: 'lfae-breadcrumbs',
  styleUrl: './breadcrumbs.css',
  template: `<nav class="crumbs" [attr.aria-label]="t()('a11y.breadcrumb')">
    <ol>
      @for (item of items(); track $index; let last = $last) {
        @if (item.href && !last) {
          <li>
            <a [href]="item.href">{{ item.label }}</a>
          </li>
        } @else {
          <li aria-current="page">{{ item.label }}</li>
        }
      }
    </ol>
  </nav>`,
})
export class Breadcrumbs {
  readonly locale = input.required<Locale>();
  readonly items = input.required<{ label: string; href?: string | undefined }[]>();
  protected readonly t = computed(() => useTranslations(this.locale()));
}

/** Responsive grid for cards (list semantics); the parent provides the <li> items. */
@Component({
  selector: 'lfae-card-grid',
  styleUrl: './card-grid.css',
  template: `<ul class="card-grid">
    <ng-content />
  </ul>`,
})
export class CardGrid {}
