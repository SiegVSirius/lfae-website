/**
 * Page templates with the markup of src/templates/…: NotFound, ContentPage (about, beliefs,
 * privacy, terms), Programs, ProgramDetail. The layout and SEO head come from Page.
 */
import { Component, computed, input } from '@angular/core';
import { localeMeta, type Locale } from '../../../../src/i18n/config';
import type { UiKey } from '../../../../src/i18n/ui/pt';
import { homePath, pathTo, useTranslations } from '../../../../src/i18n/utils';
import type { ProgramData } from '../../../../src/lib/contentSchema';
import { extractHeadings } from '../../../../src/lib/markdown';
import { Breadcrumbs, PageHeader } from '../components/basics';
import { Button } from '../components/button';
import { ProgramCard } from '../components/cards';
import { Icon } from '../components/icon';
import { Video } from '../components/interactive';
import { ContentImage } from '../components/media';
import { Faq, Prose } from '../components/text';
import { getPage, getPrograms, type Entry } from '../content';

/** 404 page (one per locale; Cloudflare serves the nearest 404.html up the path). */
@Component({
  selector: 'lfae-not-found',
  styleUrl: './not-found.css',
  imports: [Button, PageHeader],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="t()('notFound.title')"
      [intro]="t()('notFound.description')"
    />
    <div class="container section" data-not-found>
      <p>{{ t()('notFound.text') }}</p>
      <p>
        <a lfae-button [href]="home()">{{ t()('notFound.home') }}</a>
      </p>
      <h2 class="section__title">{{ t()('notFound.sections') }}</h2>
      <ul class="links">
        @for (l of links(); track l.href) {
          <li>
            <a class="links__item" [href]="l.href"
              >{{ l.label }}<span aria-hidden="true"> →</span></a
            >
          </li>
        }
      </ul>
    </div>`,
})
export class NotFoundTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly home = computed(() => homePath(this.locale()));
  protected readonly links = computed(() => {
    const t = this.t();
    const l = this.locale();
    return [
      { href: pathTo('churches', l), label: t('nav.churches') },
      { href: pathTo('events', l), label: t('nav.events') },
      { href: pathTo('programs', l), label: t('nav.programs') },
      { href: pathTo('resources', l), label: t('nav.resources') },
      { href: pathTo('about', l), label: t('nav.aboutUs') },
      { href: pathTo('contact', l), label: t('nav.contact') },
      { href: pathTo('give', l), label: t('nav.give') },
    ];
  });
}

export type ContentRouteKey = 'about' | 'beliefs' | 'privacy' | 'terms';

/** Editable text pages: About, What we believe, Privacy Policy, Terms. */
@Component({
  selector: 'lfae-content-page',
  styleUrl: './content-page.css',
  imports: [Breadcrumbs, Faq, Prose],
  template: `<section class="intro">
      <div class="container">
        <lfae-breadcrumbs [locale]="locale()" [items]="crumbs()" />
        <h1 class="intro__title">{{ title() }}</h1>
        @if (page()?.intro?.[locale()]; as intro) {
          <p class="intro__text">{{ intro }}</p>
        }
        @if (updated(); as updated) {
          <p class="intro__updated">{{ t()('page.lastUpdated', { date: updated }) }}</p>
        }
      </div>
    </section>
    <div [class]="mainClass()">
      @if (toc().length > 0) {
        <nav class="toc" aria-labelledby="toc-title">
          <h2 id="toc-title" class="toc__title">{{ t()('page.toc') }}</h2>
          <ol class="toc__list">
            @for (h of toc(); track h.id) {
              <li>
                <a [href]="'#' + h.id">{{ h.text }}</a>
              </li>
            }
          </ol>
        </nav>
      }
      <div class="main__body">
        @if (page(); as page) {
          <lfae-prose [text]="page.body?.[locale()]" [locale]="locale()" [cls]="'body'" />
        } @else {
          <p class="prose">{{ t()('placeholder.body') }}</p>
        }
        <lfae-faq [locale]="locale()" [items]="page()?.faq ?? []" [id]="routeKey() + '-faq'" />
      </div>
    </div>`,
})
export class ContentPageTemplate {
  readonly locale = input.required<Locale>();
  readonly routeKey = input.required<ContentRouteKey>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly page = computed(() => {
    const entry = getPage(this.routeKey());
    return entry && entry.data.title[this.locale()] ? entry.data : undefined;
  });
  protected readonly title = computed(
    () => this.page()?.title[this.locale()] ?? this.t()(`page.${this.routeKey()}.title` as UiKey),
  );
  private readonly isLegal = computed(
    () => this.routeKey() === 'privacy' || this.routeKey() === 'terms',
  );
  protected readonly toc = computed(() =>
    this.isLegal() ? extractHeadings(this.page()?.body?.[this.locale()]) : [],
  );
  protected readonly updated = computed(() => {
    const date = this.page()?.updatedAt;
    return date
      ? new Intl.DateTimeFormat(localeMeta[this.locale()].intl, {
          dateStyle: 'long',
          timeZone: 'UTC',
        }).format(date)
      : undefined;
  });
  protected readonly crumbs = computed(() => {
    const t = this.t();
    const l = this.locale();
    return [
      { label: t('nav.home'), href: homePath(l) },
      ...(this.routeKey() === 'beliefs'
        ? [{ label: t('nav.aboutUs'), href: pathTo('about', l) }]
        : []),
      { label: this.title() },
    ];
  });
  protected readonly mainClass = computed(
    () => `container main main--${this.routeKey()}${this.toc().length > 0 ? ' main--toc' : ''}`,
  );
}

/** Programs ("Ferramentas") list. */
@Component({
  selector: 'lfae-programs',
  styleUrl: './programs.css',
  imports: [PageHeader, ProgramCard],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="t()('page.programs.title')"
      [intro]="t()('page.programs.intro')"
    />
    <div class="container section">
      <ul class="programs">
        @for (p of programs(); track p.id) {
          <li>
            <lfae-program-card [program]="p" [locale]="locale()" [headingLevel]="2" />
          </li>
        }
      </ul>
    </div>`,
})
export class ProgramsTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly programs = computed(() => getPrograms(this.locale()));
}

/** One program (CEAPE, Immersion): intro, image, video, text, key facts, contact, FAQ. */
@Component({
  selector: 'lfae-program-detail',
  styleUrl: './program-detail.css',
  imports: [Breadcrumbs, Button, ContentImage, Faq, Icon, Prose, Video],
  template: `<section class="intro">
      <div class="container">
        <lfae-breadcrumbs [locale]="locale()" [items]="crumbs()" />
        <h1 class="intro__title">{{ title() }}</h1>
        <p class="intro__text">{{ summary() }}</p>
        @if (d().externalUrl; as url) {
          <p class="intro__cta">
            <a
              lfae-button
              [href]="url"
              [external]="true"
              [externalLabel]="t()('a11y.externalSite')"
              >{{ t()('program.externalLink') }}</a
            >
          </p>
        }
      </div>
    </section>
    <div [class]="hasSide() ? 'container main main--side' : 'container main'">
      <div class="main__body">
        <lfae-content-image
          [image]="d().image"
          [alt]="d().imageAlt"
          [locale]="locale()"
          [priority]="true"
        />
        @if (d().videoUrl || d().videoPlaceholder) {
          <lfae-video [locale]="locale()" [url]="d().videoUrl" [title]="title()" />
        }
        <lfae-prose [text]="d().description?.[locale()]" [locale]="locale()" />
      </div>
      @if (hasSide()) {
        <aside class="side">
          @if (d().keyFacts.length > 0) {
            <section class="side__card" aria-labelledby="key-facts">
              <h2 id="key-facts" class="side__title">{{ t()('program.keyFacts') }}</h2>
              <dl class="side__facts">
                @for (f of d().keyFacts; track $index) {
                  <div>
                    <dt>{{ f.label[locale()] ?? f.label.pt }}</dt>
                    <dd>{{ f.value[locale()] ?? f.value.pt }}</dd>
                  </div>
                }
              </dl>
            </section>
          }
          @if (d().contactEmail; as email) {
            <section class="side__card" aria-labelledby="program-contact">
              <h2 id="program-contact" class="side__title">{{ t()('program.contact') }}</h2>
              <a class="side__mail" [href]="'mailto:' + email">
                <lfae-icon name="mail" />
                <span>{{ email }}</span>
              </a>
            </section>
          }
        </aside>
      }
    </div>
    @if (d().faq.length > 0) {
      <div class="container faq-wrap">
        <lfae-faq [locale]="locale()" [items]="d().faq" [id]="'program-faq'" />
      </div>
    }`,
})
export class ProgramDetailTemplate {
  readonly locale = input.required<Locale>();
  readonly program = input.required<Entry<ProgramData>>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.program().data);
  protected readonly title = computed(() => this.d().title[this.locale()] ?? this.d().title.pt);
  protected readonly summary = computed(
    () => this.d().summary[this.locale()] ?? this.d().summary.pt,
  );
  protected readonly hasSide = computed(
    () => this.d().keyFacts.length > 0 || Boolean(this.d().contactEmail),
  );
  protected readonly crumbs = computed(() => [
    { label: this.t()('nav.home'), href: homePath(this.locale()) },
    { label: this.t()('nav.programs'), href: pathTo('programs', this.locale()) },
    { label: this.title() },
  ]);
}
