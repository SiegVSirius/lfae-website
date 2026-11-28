/**
 * Content cards with the markup of their Astro counterparts: ChurchCard, EventCard, ProgramCard
 * (src/components/ui/…).
 */
import { Component, computed, input } from '@angular/core';
import { localeMeta, type Locale } from '../../../../src/i18n/config';
import type { UiKey } from '../../../../src/i18n/ui/pt';
import { localizePath, useTranslations } from '../../../../src/i18n/utils';
import { serviceLabel } from '../../../../src/lib/churches';
import type { ChurchData, EventData, ProgramData } from '../../../../src/lib/contentSchema';
import { formatDateRange } from '../../../../src/lib/events';
import type { Entry } from '../content';
import { Badge } from './basics';
import { Card } from './card';
import { Icon } from './icon';
import { EventArt } from './media';
import { Picture } from './picture';
import { SvgAsset } from './svg-asset';

/** Compact church card: name, city/country, meeting times. Whole card is one link. */
@Component({
  selector: 'lfae-church-card',
  styleUrl: './church-card.css',
  imports: [Card, Icon],
  template: `@if (href() && name()) {
    <lfae-card [href]="href()!" [title]="name()!" [headingLevel]="headingLevel()">
      <p class="church-card__place" ngProjectAs="[meta]">{{ d().city }} · {{ country() }}</p>
      @if (showAddress()) {
        <p class="church-card__address">{{ d().address }}</p>
      }
      @for (s of services(); track $index) {
        <p class="church-card__line">
          <lfae-icon name="clock" />
          <span
            ><span class="sr-only">{{ t()('church.services') }}: </span>{{ s }}</span
          >
        </p>
      }
    </lfae-card>
  }`,
})
export class ChurchCard {
  readonly church = input.required<Entry<ChurchData>>();
  readonly locale = input.required<Locale>();
  readonly headingLevel = input<2 | 3>(3);
  readonly showAddress = input(false);
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.church().data);
  protected readonly href = computed(() =>
    localizePath(
      { key: 'churchDetail', slugs: this.d().slug, id: this.church().id },
      this.locale(),
    ),
  );
  protected readonly name = computed(() => this.d().name[this.locale()]);
  protected readonly country = computed(
    () => this.d().country[this.locale()] ?? this.d().country.pt,
  );
  protected readonly services = computed(() =>
    this.d().services.map((s) => serviceLabel(s, this.t())),
  );
}

/**
 * Event card: status, dates, place, optional artwork. The media slot is always rendered (empty
 * without artwork), as Astro's `Astro.slots.has('media')` is true for the conditional slot.
 */
@Component({
  selector: 'lfae-event-card',
  styleUrl: './event-card.css',
  imports: [Badge, Card, EventArt, Icon],
  template: `@if (href() && title()) {
    <lfae-card
      [href]="href()!"
      [title]="title()!"
      [headingLevel]="headingLevel()"
      [hasMedia]="true"
    >
      @if (withArt()) {
        <ng-container ngProjectAs="[media]"
          ><lfae-event-art [event]="event()" [locale]="locale()"
        /></ng-container>
      }
      <ng-container ngProjectAs="[meta]">
        <lfae-badge [tone]="d().status === 'open' ? 'positive' : 'muted'">{{
          t()(statusKey())
        }}</lfae-badge>
        @if (d().sample) {
          <lfae-badge [tone]="'muted'">{{ t()('sample.badge') }}</lfae-badge>
        }
      </ng-container>
      <p class="event-card__line">
        <lfae-icon name="calendar" />
        <span
          ><span class="sr-only">{{ t()('events.when') }}: </span>{{ when() }}</span
        >
      </p>
      <p class="event-card__line">
        <lfae-icon name="map-pin" />
        <span
          ><span class="sr-only">{{ t()('events.where') }}: </span>{{ where() }}</span
        >
      </p>
      @if (d().summary?.[locale()]; as summary) {
        <p>{{ summary }}</p>
      }
    </lfae-card>
  }`,
})
export class EventCard {
  readonly event = input.required<Entry<EventData>>();
  readonly locale = input.required<Locale>();
  readonly headingLevel = input<2 | 3>(2);
  readonly withArt = input(false);
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.event().data);
  protected readonly href = computed(() =>
    localizePath({ key: 'eventDetail', slugs: this.d().slug, id: this.event().id }, this.locale()),
  );
  protected readonly title = computed(() => this.d().title[this.locale()]);
  protected readonly statusKey = computed(() => `events.status.${this.d().status}` as UiKey);
  protected readonly when = computed(() =>
    formatDateRange(this.d(), localeMeta[this.locale()].intl),
  );
  protected readonly where = computed(
    () => this.d().location[this.locale()] ?? this.d().location.pt,
  );
}

/** Program card: photo (or brand panel) + title + summary; the whole card is one link. */
@Component({
  selector: 'lfae-program-card',
  styleUrl: './program-card.css',
  imports: [Picture, SvgAsset],
  template: `@if (href() && title()) {
    <article class="program">
      @if (d().image; as image) {
        <lfae-picture
          [src]="image"
          [preset]="'card'"
          [sizes]="'(min-width: 64rem) 34rem, 100vw'"
          [loading]="'lazy'"
          [cls]="'program__img'"
        />
      } @else {
        <div class="program__art" aria-hidden="true">
          <lfae-svg-asset name="crown-watermark" cls="program__crown" [ariaHidden]="false" />
        </div>
      }
      <div class="program__body">
        @if (headingLevel() === 2) {
          <h2 class="program__title">
            <a class="program__link" [href]="href()">{{ title() }}</a>
          </h2>
        } @else {
          <h3 class="program__title">
            <a class="program__link" [href]="href()">{{ title() }}</a>
          </h3>
        }
        <p class="program__summary">{{ d().summary[locale()] ?? d().summary.pt }}</p>
      </div>
    </article>
  }`,
})
export class ProgramCard {
  readonly program = input.required<Entry<ProgramData>>();
  readonly locale = input.required<Locale>();
  readonly headingLevel = input<2 | 3>(3);
  protected readonly d = computed(() => this.program().data);
  protected readonly href = computed(() =>
    localizePath(
      { key: 'programDetail', slugs: this.d().slug, id: this.program().id },
      this.locale(),
    ),
  );
  protected readonly title = computed(() => this.d().title[this.locale()]);
}
