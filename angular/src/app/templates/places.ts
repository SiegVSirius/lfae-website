/**
 * Page templates with the markup of src/templates/…: Churches, ChurchDetail, Events, EventDetail.
 */
import { Component, computed, input } from '@angular/core';
import { localeMeta, type Locale } from '../../../../src/i18n/config';
import type { UiKey } from '../../../../src/i18n/ui/pt';
import { homePath, localizePath, pathTo, useTranslations } from '../../../../src/i18n/utils';
import {
  appleDirectionsUrl,
  googleDirectionsUrl,
  serviceLabel,
} from '../../../../src/lib/churches';
import type { ChurchData, EventData } from '../../../../src/lib/contentSchema';
import { formatDateRange } from '../../../../src/lib/events';
import { headingId } from '../../../../src/lib/markdown';
import { site } from '../../../../src/lib/site';
import {
  Badge,
  Breadcrumbs,
  CardGrid,
  EmptyState,
  PageHeader,
  SectionHeader,
} from '../components/basics';
import { Button } from '../components/button';
import { ChurchCard, EventCard } from '../components/cards';
import { ChurchesMap } from '../components/churches-map';
import { ExternalLink } from '../components/external-link';
import { Icon } from '../components/icon';
import { FilterGroup } from '../components/interactive';
import { ContentImage, EventArt, StreetMap } from '../components/media';
import { Prose } from '../components/text';
import { getChurches, getUpcomingEvents, type Entry } from '../content';

/** Churches directory: country filter (CSS-only), cards and the overview map. */
@Component({
  selector: 'lfae-churches',
  styleUrl: './churches.css',
  imports: [ChurchCard, ChurchesMap, FilterGroup, PageHeader],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="t()('page.churches.title')"
      [intro]="t()('page.churches.intro')"
    />
    <div class="container section">
      @if (churches().length === 0) {
        <p>{{ t()('page.churches.empty') }}</p>
      } @else {
        <div
          class="layout"
          data-filter-scope="country"
          [attr.data-filter-count-template]="t()('filter.results')"
        >
          <div class="layout__list">
            @if (countries().length > 1) {
              <lfae-filter-group
                [name]="'country'"
                [legend]="t()('page.churches.filterLegend')"
                [allLabel]="t()('page.churches.allCountries')"
                [options]="countries()"
              />
            }
            <ul class="list">
              @for (c of churches(); track c.id) {
                <li data-filter-item [attr.data-country]="countryValue(c)">
                  <lfae-church-card
                    [church]="c"
                    [locale]="locale()"
                    [headingLevel]="2"
                    [showAddress]="true"
                  />
                </li>
              }
            </ul>
          </div>
          <div class="layout__map">
            <lfae-churches-map [locale]="locale()" [churches]="churches()" />
          </div>
        </div>
      }
    </div>`,
})
export class ChurchesTemplate {
  readonly locale = input.required<Locale>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly churches = computed(() => getChurches(this.locale()));
  protected readonly countryValue = (c: Entry<ChurchData>) => headingId(c.data.country.pt);
  protected readonly countries = computed(() =>
    [
      ...new Map(
        this.churches().map((c) => [
          this.countryValue(c),
          c.data.country[this.locale()] ?? c.data.country.pt,
        ]),
      ),
    ].map(([value, label]) => ({ value, label })),
  );
}

/** One church: meetings, address, directions, street map, photo, text, events, other churches. */
@Component({
  selector: 'lfae-church-detail',
  styleUrl: './church-detail.css',
  imports: [
    Breadcrumbs,
    CardGrid,
    ChurchCard,
    ContentImage,
    EventCard,
    Icon,
    Prose,
    SectionHeader,
    StreetMap,
  ],
  template: `<section class="intro">
      <div class="container">
        <lfae-breadcrumbs [locale]="locale()" [items]="crumbs()" />
        <p class="intro__place">{{ d().city }} · {{ country() }}</p>
        <h1 class="intro__title">{{ name() }}</h1>
      </div>
    </section>
    <div class="container main">
      <div class="main__grid">
        <section class="info" aria-labelledby="church-info">
          <h2 id="church-info" class="sr-only">{{ t()('church.infoTitle') }}</h2>
          @if (d().services.length > 0) {
            <div class="info__block">
              <h3 class="info__label"><lfae-icon name="clock" /> {{ t()('church.services') }}</h3>
              <ul class="info__services">
                @for (s of services(); track $index) {
                  <li>{{ s }}</li>
                }
              </ul>
            </div>
          }
          <div class="info__block">
            <h3 class="info__label"><lfae-icon name="map-pin" /> {{ t()('church.address') }}</h3>
            <p class="info__address">{{ d().address }}</p>
          </div>
          <div class="info__block">
            <h3 class="info__label">{{ t()('church.directionsTitle') }}</h3>
            <ul class="info__directions">
              <li>
                <a class="direction" [href]="google()" rel="noopener"
                  >{{ t()('church.directionsGoogle') }}<span aria-hidden="true"> ↗</span
                  ><span class="sr-only">{{ t()('a11y.externalSite') }}</span></a
                >
              </li>
              <li>
                <a class="direction" [href]="apple()" rel="noopener"
                  >{{ t()('church.directionsApple') }}<span aria-hidden="true"> ↗</span
                  ><span class="sr-only">{{ t()('a11y.externalSite') }}</span></a
                >
              </li>
            </ul>
          </div>
        </section>
        <lfae-street-map
          [locale]="locale()"
          [churchId]="church().id"
          [address]="d().address"
          [cls]="'main__map'"
        />
      </div>
      <lfae-content-image [image]="d().image" [alt]="d().imageAlt" [locale]="locale()" />
      <section class="block" aria-labelledby="what-to-expect">
        <h2 id="what-to-expect">{{ t()('church.whatToExpectTitle') }}</h2>
        @if (d().whatToExpect?.[locale()]; as text) {
          <lfae-prose [text]="text" [locale]="locale()" />
        } @else {
          <p class="prose">{{ t()('church.whatToExpectText') }}</p>
        }
        <lfae-prose [text]="d().description?.[locale()]" [locale]="locale()" />
        <p class="prose contact-line">
          @if (hasContact()) {
            {{ d().contact?.name }}
            @if (d().contact?.phone; as phone) {
              · <a [href]="'tel:' + phone.replace(spaces, '')">{{ phone }}</a>
            }
            @if (d().contact?.email; as email) {
              · <a [href]="'mailto:' + email">{{ email }}</a>
            }
          } @else {
            {{ t()('church.contactFallback') }} <a [href]="'mailto:' + email">{{ email }}</a>.
          }
        </p>
      </section>
      @if (eventsHere().length > 0) {
        <section class="block" aria-labelledby="church-events" data-church-events>
          <lfae-section-header [id]="'church-events'" [title]="t()('church.upcomingEvents')" />
          <lfae-card-grid>
            @for (e of eventsHere(); track e.id) {
              <li>
                <lfae-event-card [event]="e" [locale]="locale()" [headingLevel]="3" />
              </li>
            }
          </lfae-card-grid>
        </section>
      }
      @if (otherChurches().length > 0) {
        <section class="block" aria-labelledby="other-churches">
          <lfae-section-header
            [id]="'other-churches'"
            [title]="t()('church.otherChurches')"
            [link]="{ href: churchesPath(), label: t()('page.home.allChurches') }"
          />
          <ul class="church-grid">
            @for (c of otherChurches(); track c.id) {
              <li>
                <lfae-church-card [church]="c" [locale]="locale()" />
              </li>
            }
          </ul>
        </section>
      }
    </div>`,
})
export class ChurchDetailTemplate {
  readonly locale = input.required<Locale>();
  readonly church = input.required<Entry<ChurchData>>();
  protected readonly email = site.email;
  protected readonly spaces = /\s+/g;
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.church().data);
  protected readonly name = computed(() => this.d().name[this.locale()] ?? this.d().name.pt);
  protected readonly country = computed(
    () => this.d().country[this.locale()] ?? this.d().country.pt,
  );
  protected readonly services = computed(() =>
    this.d().services.map((s) => serviceLabel(s, this.t())),
  );
  protected readonly google = computed(() =>
    googleDirectionsUrl(this.d().address, this.d().coordinates),
  );
  protected readonly apple = computed(() =>
    appleDirectionsUrl(this.d().address, this.d().coordinates),
  );
  protected readonly hasContact = computed(() => {
    const c = this.d().contact;
    return Boolean(c?.name || c?.phone || c?.email);
  });
  protected readonly churchesPath = computed(() => pathTo('churches', this.locale()));
  protected readonly otherChurches = computed(() =>
    getChurches(this.locale()).filter((c) => c.id !== this.church().id),
  );
  protected readonly eventsHere = computed(() =>
    getUpcomingEvents(this.locale()).filter((e) => e.data.church === this.church().id),
  );
  protected readonly crumbs = computed(() => [
    { label: this.t()('nav.home'), href: homePath(this.locale()) },
    { label: this.t()('nav.churches'), href: this.churchesPath() },
    { label: this.name() },
  ]);
}

/** Upcoming events, or a friendly empty state. */
@Component({
  selector: 'lfae-events',
  styleUrl: './events.css',
  imports: [CardGrid, EmptyState, EventCard, ExternalLink, PageHeader],
  template: `<lfae-page-header
      [locale]="locale()"
      [title]="t()('page.events.title')"
      [intro]="t()('page.events.intro')"
    />
    <div class="container section">
      @if (events().length > 0) {
        <section [attr.aria-label]="t()('events.listLabel')">
          <lfae-card-grid>
            @for (event of events(); track event.id) {
              <li>
                <lfae-event-card [event]="event" [locale]="locale()" [withArt]="true" />
              </li>
            }
          </lfae-card-grid>
        </section>
      } @else {
        <lfae-empty-state [title]="t()('events.emptyTitle')" [text]="t()('events.emptyText')">
          <a lfae-external-link class="empty-link" [href]="social.instagram" [locale]="locale()">{{
            t()('social.instagram')
          }}</a>
          <a lfae-external-link class="empty-link" [href]="social.youtube" [locale]="locale()">{{
            t()('social.youtube')
          }}</a>
        </lfae-empty-state>
      }
    </div>`,
})
export class EventsTemplate {
  readonly locale = input.required<Locale>();
  protected readonly social = site.social;
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly events = computed(() => getUpcomingEvents(this.locale()));
}

/** One event: status, artwork, dates, place, registration, add to calendar, text. */
@Component({
  selector: 'lfae-event-detail',
  styleUrl: './event-detail.css',
  imports: [Badge, Breadcrumbs, Button, EventArt, Icon, Prose],
  template: `<section class="intro">
      <div class="container">
        <lfae-breadcrumbs [locale]="locale()" [items]="crumbs()" />
        <div class="intro__badges">
          <lfae-badge [tone]="d().status === 'open' ? 'positive' : 'muted'">{{
            t()(statusKey())
          }}</lfae-badge>
          @if (d().sample) {
            <lfae-badge [tone]="'muted'">{{ t()('sample.badge') }}</lfae-badge>
          }
        </div>
        <h1 class="intro__title">{{ title() }}</h1>
        @if (d().summary?.[locale()]; as summary) {
          <p class="intro__summary">{{ summary }}</p>
        }
      </div>
    </section>
    <div class="container main">
      <div class="main__grid">
        <lfae-event-art
          [event]="event()"
          [locale]="locale()"
          [priority]="true"
          [creditLinks]="true"
        />
        <div class="facts">
          <dl class="facts__list">
            <div>
              <dt><lfae-icon name="calendar" /> {{ t()('events.when') }}</dt>
              <dd>{{ when() }}</dd>
            </div>
            <div>
              <dt><lfae-icon name="map-pin" /> {{ t()('events.where') }}</dt>
              <dd>
                @if (d().venue; as venue) {
                  {{ venue }}<br />
                }
                {{ where() }}
                @if (church(); as church) {
                  <br /><a [href]="church.href">{{ church.name }}</a>
                }
              </dd>
            </div>
            <div>
              <dt>{{ t()('events.registration') }}</dt>
              <dd>{{ t()(statusKey()) }}</dd>
            </div>
          </dl>
          <div class="facts__actions">
            @if (registerUrl(); as url) {
              <a
                lfae-button
                [href]="url"
                [external]="true"
                [externalLabel]="t()('a11y.externalSite')"
                >{{ t()('events.register') }}</a
              >
            }
            <a class="ics" [href]="icsHref()" [attr.download]="icsName()">
              <lfae-icon name="download" />
              <span>{{ t()('events.addToCalendar') }}</span>
              <span class="ics__hint">{{ t()('events.addToCalendarHint') }}</span>
            </a>
          </div>
        </div>
      </div>
      <lfae-prose [text]="d().description?.[locale()]" [locale]="locale()" />
    </div>`,
})
export class EventDetailTemplate {
  readonly locale = input.required<Locale>();
  readonly event = input.required<Entry<EventData>>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.event().data);
  protected readonly title = computed(() => this.d().title[this.locale()] ?? this.d().title.pt);
  protected readonly statusKey = computed(() => `events.status.${this.d().status}` as UiKey);
  protected readonly when = computed(() =>
    formatDateRange(this.d(), localeMeta[this.locale()].intl),
  );
  protected readonly where = computed(
    () => this.d().location[this.locale()] ?? this.d().location.pt,
  );
  protected readonly church = computed(() => {
    const id = this.d().church;
    const church = id ? getChurches().find((c) => c.id === id) : undefined;
    if (!church) return undefined;
    const href = localizePath(
      { key: 'churchDetail', slugs: church.data.slug, id: church.id },
      this.locale(),
    );
    return href
      ? { href, name: church.data.name[this.locale()] ?? church.data.name.pt }
      : undefined;
  });
  protected readonly registerUrl = computed(() =>
    this.d().status === 'open' ? this.d().registrationUrl : undefined,
  );
  protected readonly icsHref = computed(() => `/ics/${this.locale()}/${this.event().id}.ics`);
  protected readonly icsName = computed(
    () => `${this.d().slug[this.locale()] ?? this.d().slug.pt}.ics`,
  );
  protected readonly crumbs = computed(() => [
    { label: this.t()('nav.home'), href: homePath(this.locale()) },
    { label: this.t()('nav.events'), href: pathTo('events', this.locale()) },
    { label: this.title() },
  ]);
}
