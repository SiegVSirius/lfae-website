/** Page templates with the markup of src/templates/…: Resources, Give, Contact, Home. */
import { Component, computed, input } from '@angular/core';
import type { Locale } from '../../../../src/i18n/config';
import type { UiKey } from '../../../../src/i18n/ui/pt';
import { pathTo, useTranslations } from '../../../../src/i18n/utils';
import { splitSections } from '../../../../src/lib/markdown';
import { site } from '../../../../src/lib/site';
import { CardGrid, PageHeader, SectionHeader } from '../components/basics';
import { Button } from '../components/button';
import { Card } from '../components/card';
import { ChurchCard, EventCard, ProgramCard } from '../components/cards';
import { ExternalLink } from '../components/external-link';
import { Icon } from '../components/icon';
import { ContactForm, CopyButton, FilterGroup } from '../components/interactive';
import { SvgAsset } from '../components/svg-asset';
import { Faq, Prose } from '../components/text';
import {
  getChurches,
  getGiving,
  getPage,
  getPrograms,
  getResources,
  getUpcomingEvents,
} from '../content';

/** Shared resources (Google Drive folders), CSS-only type filter, new tab. */
@Component({
  selector: 'lfae-resources',
  styleUrl: './resources.css',
  imports: [Card, FilterGroup, PageHeader],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="t()('page.resources.title')"
      [intro]="t()('page.resources.intro')"
    />
    <div class="container section">
      @if (resources().length === 0) {
        <p>{{ t()('page.resources.empty') }}</p>
      }
      @if (resources().length > 0) {
        <div data-filter-scope="category" [attr.data-filter-count-template]="t()('filter.results')">
          <lfae-filter-group
            [name]="'category'"
            [legend]="t()('page.resources.filterLegend')"
            [allLabel]="t()('page.resources.allTypes')"
            [options]="categories()"
          />
          <ul class="list">
            @for (r of resources(); track r.id) {
              <li data-filter-item [attr.data-category]="r.data.category">
                <lfae-card
                  [href]="r.data.url"
                  [title]="r.data.title[locale()] ?? r.data.title.pt"
                  [headingLevel]="2"
                  [external]="true"
                  [newTab]="true"
                  [externalLabel]="t()('a11y.newTabDrive')"
                >
                  <p class="resource__type" ngProjectAs="[meta]">
                    {{ category(r.data.category) }}{{ r.data.year ? ' · ' + r.data.year : '' }}
                  </p>
                  @if (r.data.description?.[locale()]; as description) {
                    <p>{{ description }}</p>
                  }
                  <p class="resource__open" aria-hidden="true">{{ t()('resources.open') }} ↗</p>
                </lfae-card>
              </li>
            }
          </ul>
        </div>
      }
    </div>`,
})
export class ResourcesTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly resources = computed(() => getResources(this.locale()));
  protected readonly category = (c: string) => this.t()(`resources.category.${c}` as UiKey);
  protected readonly categories = computed(() =>
    (['utilities', 'music', 'conferences', 'programs'] as const)
      .filter((c) => this.resources().some((r) => r.data.category === c))
      .map((c) => ({ value: c, label: this.category(c) })),
  );
}

/** Ways to give (copy buttons), ACIP trust block, FAQ. */
@Component({
  selector: 'lfae-give',
  styleUrl: './give.css',
  imports: [Button, CopyButton, Faq, PageHeader, Prose],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="title()"
      [intro]="page()?.intro?.[locale()] ?? t()('page.give.intro')"
      [placeholder]="!page()"
    />
    <div class="container section">
      @if (methods().length > 0) {
        <section aria-labelledby="give-methods">
          <h2 id="give-methods" class="give__heading">{{ t()('give.methodsTitle') }}</h2>
          <ul class="give__list">
            @for (m of methods(); track m.id) {
              <li class="give__card">
                <h3 class="give__title">{{ m.data.title[locale()] ?? m.data.title.pt }}</h3>
                @if (m.data.description?.[locale()]; as description) {
                  <p class="give__desc">{{ description }}</p>
                }
                @if (m.data.details.length > 0) {
                  <dl class="give__details">
                    @for (d of m.data.details; track $index) {
                      <div>
                        <dt>{{ d.label[locale()] ?? d.label.pt }}</dt>
                        <dd>
                          <span class="give__value">{{ d.value }}</span>
                          @if (d.copy) {
                            <lfae-copy-button
                              [locale]="locale()"
                              [value]="d.value"
                              [label]="d.label[locale()] ?? d.label.pt"
                            />
                          }
                        </dd>
                      </div>
                    }
                  </dl>
                }
                @if (m.data.url; as url) {
                  <a
                    lfae-button
                    [href]="url"
                    [external]="true"
                    [externalLabel]="t()('a11y.externalSite')"
                    >{{ m.data.buttonLabel?.[locale()] ?? t()('nav.give') }}</a
                  >
                }
              </li>
            }
          </ul>
        </section>
      }
      <div class="give__more">
        <lfae-prose [text]="page()?.body?.[locale()]" [locale]="locale()" />
        @if (page()?.aside?.[locale()]; as aside) {
          <aside class="trust" aria-labelledby="give-trust">
            <h2 id="give-trust" class="trust__title">{{ t()('give.trustTitle') }}</h2>
            <lfae-prose [text]="aside" [locale]="locale()" />
          </aside>
        }
      </div>
      <lfae-faq [locale]="locale()" [items]="page()?.faq ?? []" [id]="'give-faq'" />
    </div>`,
})
export class GiveTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly page = computed(() => {
    const entry = getPage('give');
    return entry?.data.title[this.locale()] ? entry.data : undefined;
  });
  protected readonly title = computed(
    () => this.page()?.title[this.locale()] ?? this.t()('page.give.title'),
  );
  protected readonly methods = computed(() => getGiving(this.locale()));
}

/** Contact form, general email, social links. */
@Component({
  selector: 'lfae-contact',
  styleUrl: './contact.css',
  imports: [ContactForm, ExternalLink, Icon, PageHeader, Prose],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="title()"
      [intro]="page()?.intro?.[locale()] ?? t()('page.contact.intro')"
      [placeholder]="!page()"
    />
    <div class="container section">
      <section class="section__form" aria-labelledby="form-title">
        <h2 id="form-title" class="section__title">{{ t()('form.title') }}</h2>
        <lfae-contact-form [locale]="locale()" [churches]="churches()" />
      </section>
      <aside class="side">
        <section class="side__card" aria-labelledby="email-title">
          <h2 id="email-title" class="side__title">{{ t()('page.contact.emailLabel') }}</h2>
          <a class="side__mail" [href]="'mailto:' + email">
            <lfae-icon name="mail" />
            <span>{{ email }}</span>
          </a>
          <lfae-prose [text]="page()?.body?.[locale()]" [locale]="locale()" />
        </section>
        <section class="side__card" aria-labelledby="follow-title">
          <h2 id="follow-title" class="side__title">{{ t()('page.contact.followTitle') }}</h2>
          <ul class="side__social">
            <li>
              <a lfae-external-link [href]="social.instagram" [locale]="locale()">{{
                t()('social.instagram')
              }}</a>
            </li>
            <li>
              <a lfae-external-link [href]="social.youtube" [locale]="locale()">{{
                t()('social.youtube')
              }}</a>
            </li>
            <li>
              <a lfae-external-link [href]="social.spotify" [locale]="locale()">{{
                t()('social.spotify')
              }}</a>
            </li>
          </ul>
        </section>
      </aside>
    </div>`,
})
export class ContactTemplate {
  readonly locale = input.required<Locale>();
  protected readonly email = site.email;
  protected readonly social = site.social;
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly page = computed(() => {
    const entry = getPage('contact');
    return entry?.data.title[this.locale()] ? entry.data : undefined;
  });
  protected readonly title = computed(
    () => this.page()?.title[this.locale()] ?? this.t()('page.contact.title'),
  );
  protected readonly churches = computed(() => getChurches(this.locale()));
}

/** Home: hero, churches, next events, mission/vision, programs, resources, give band. */
@Component({
  selector: 'lfae-home',
  styleUrl: './home.css',
  imports: [Button, CardGrid, ChurchCard, EventCard, ProgramCard, Prose, SectionHeader, SvgAsset],
  template: `<section class="hero surface-inverse surface-textured">
      <lfae-svg-asset name="crown-watermark" cls="hero__crown" />
      <div class="container hero__inner">
        <h1 class="hero__title">{{ page()?.title?.[locale()] ?? t()('page.home.heroTitle') }}</h1>
        <p class="hero__intro">{{ page()?.intro?.[locale()] ?? t()('page.home.heroIntro') }}</p>
        <div class="hero__actions">
          <a lfae-button [href]="path('churches')" [variant]="'accent'">{{
            t()('page.home.ctaChurches')
          }}</a>
          <a lfae-button [href]="path('events')" [variant]="'outline-inverse'">{{
            t()('page.home.ctaEvents')
          }}</a>
        </div>
      </div>
    </section>
    <section class="band" aria-labelledby="home-churches">
      <div class="container">
        <lfae-section-header
          [id]="'home-churches'"
          [title]="t()('page.home.churchesTitle')"
          [lead]="t()('page.home.churchesLead')"
          [link]="{ href: path('churches'), label: t()('page.home.allChurches') }"
        />
        <ul class="church-grid">
          @for (church of churches(); track church.id) {
            <li>
              <lfae-church-card [church]="church" [locale]="locale()" />
            </li>
          }
        </ul>
      </div>
    </section>
    @if (nextEvents().length > 0) {
      <section class="band band--tint" aria-labelledby="next-events" data-next-events>
        <div class="container">
          <lfae-section-header
            [id]="'next-events'"
            [title]="t()('page.home.nextEvents')"
            [link]="{ href: path('events'), label: t()('page.home.allEvents') }"
          />
          <lfae-card-grid>
            @for (event of nextEvents(); track event.id) {
              <li>
                <lfae-event-card [event]="event" [locale]="locale()" [headingLevel]="3" />
              </li>
            }
          </lfae-card-grid>
        </div>
      </section>
    }
    @if (page()?.body?.[locale()]) {
      <section class="band mission" [attr.aria-label]="t()('nav.aboutUs')">
        <div class="container mission__inner">
          @if (pillars().length > 0) {
            <div class="pillars">
              @for (s of pillars(); track $index) {
                <article class="pillar">
                  <h2 class="pillar__title">{{ s.title }}</h2>
                  <lfae-prose [text]="s.body" [locale]="locale()" />
                </article>
              }
            </div>
          }
          <lfae-prose [text]="rest()" [locale]="locale()" [cls]="'mission__prose'" />
          <p>
            <a lfae-button [href]="path('about')" [variant]="'secondary'">{{
              t()('page.home.aboutLink')
            }}</a>
          </p>
        </div>
      </section>
    }
    @if (programs().length > 0) {
      <section class="band band--tint" aria-labelledby="home-programs">
        <div class="container">
          <lfae-section-header
            [id]="'home-programs'"
            [title]="t()('page.home.programsTitle')"
            [link]="{ href: path('programs'), label: t()('nav.programsAll') }"
          />
          <ul class="programs">
            @for (p of programs(); track p.id) {
              <li>
                <lfae-program-card [program]="p" [locale]="locale()" />
              </li>
            }
          </ul>
        </div>
      </section>
    }
    <section class="band" aria-labelledby="home-resources">
      <div class="container resources">
        <div>
          <h2 id="home-resources" class="resources__title">
            {{ t()('page.home.resourcesTitle') }}
          </h2>
          <p class="resources__text">{{ t()('page.home.resourcesText') }}</p>
        </div>
        <a lfae-button [href]="path('resources')" [variant]="'secondary'">{{
          t()('page.home.resourcesCta')
        }}</a>
      </div>
    </section>
    <section class="give-band surface-inverse" aria-labelledby="give-band-title">
      <div class="container give-band__inner">
        <p class="give-band__accent">{{ t()('page.home.accent') }}</p>
        <h2 id="give-band-title" class="give-band__title">{{ t()('page.home.giveTitle') }}</h2>
        <p class="give-band__text">{{ t()('page.home.giveText') }}</p>
        <a lfae-button [href]="path('give')" [variant]="'accent'">{{ t()('nav.give') }}</a>
      </div>
    </section>`,
})
export class HomeTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly path = (key: Parameters<typeof pathTo>[0]) => pathTo(key, this.locale());
  protected readonly page = computed(() => {
    const entry = getPage('home');
    return entry?.data.title[this.locale()] ? entry.data : undefined;
  });
  protected readonly churches = computed(() => getChurches(this.locale()));
  protected readonly programs = computed(() => getPrograms(this.locale()));
  protected readonly nextEvents = computed(() => getUpcomingEvents(this.locale()).slice(0, 3));
  /** Mission and vision (the first two `## ` sections) side by side; the rest below. */
  private readonly sections = computed(() => splitSections(this.page()?.body?.[this.locale()]));
  protected readonly pillars = computed(() =>
    this.sections()
      .slice(0, 2)
      .filter((s) => s.heading)
      .map((s) => ({ title: s.heading.replace(/\*\*/g, ''), body: s.body })),
  );
  protected readonly rest = computed(() =>
    this.sections()
      .slice(this.pillars().length)
      .map((s) => (s.heading ? `## ${s.heading}\n\n${s.body}` : s.body))
      .join('\n\n'),
  );
}
