/**
 * Images and maps with the markup of their Astro counterparts: ContentImage, MapPlaceholder,
 * StreetMap, EventArt (src/components/ui/…). Images come from the build manifest (Picture).
 */
import { Component, computed, input } from '@angular/core';
import { localeMeta, type Locale, type Localized } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';
import type { EventData } from '../../../../src/lib/contentSchema';
import { eventArtCity } from '../../../../src/lib/eventArtCity';
import { formatDateRange } from '../../../../src/lib/events';
import credits from '../../../../src/assets/images/events/credits.json';
import manifestJson from '../../generated/images.json';
import type { Entry } from '../content';
import { Icon } from './icon';
import { Picture } from './picture';
import { SvgAsset } from './svg-asset';

const manifest = manifestJson as Record<string, unknown>;

/** Optimized content image (AVIF/WebP) with a localized alt text. */
@Component({
  selector: 'lfae-content-image',
  styleUrl: './content-image.css',
  imports: [Picture],
  template: `@if (image(); as image) {
    <figure class="content-image">
      <lfae-picture
        [src]="image"
        [preset]="'photo'"
        [alt]="altText()"
        [sizes]="'(min-width: 72rem) 72rem, 100vw'"
        [loading]="priority() ? 'eager' : 'lazy'"
        [fetchpriority]="priority() ? 'high' : 'auto'"
      />
    </figure>
  }`,
})
export class ContentImage {
  readonly image = input.required<string | undefined>();
  readonly alt = input.required<Localized<string> | undefined>();
  readonly locale = input.required<Locale>();
  readonly priority = input(false);
  protected readonly altText = computed(() => this.alt()?.[this.locale()] ?? this.alt()?.pt ?? '');
}

/** Map area placeholder (church without a street map yet). */
@Component({
  selector: 'lfae-map-placeholder',
  styleUrl: './map-placeholder.css',
  imports: [Icon, SvgAsset],
  template: `<div [class]="cls() ? 'map ' + cls() : 'map'" data-map-placeholder>
    <lfae-svg-asset name="crown-watermark" cls="map__crown" />
    <div class="map__label">
      <lfae-icon name="map-pin" cls="map__icon" />
      <p class="map__title">{{ t()('church.mapPlaceholder') }}</p>
      <p class="map__text">{{ t()('church.mapPlaceholderText') }}</p>
    </div>
  </div>`,
})
export class MapPlaceholder {
  readonly locale = input.required<Locale>();
  readonly cls = input<string>();
  protected readonly t = computed(() => useTranslations(this.locale()));
}

/** Static street map of one church (OSM tiles at build time), marker in HTML, attribution. */
@Component({
  selector: 'lfae-street-map',
  styleUrl: './street-map.css',
  imports: [Icon, MapPlaceholder, Picture],
  template: `@if (source(); as source) {
      <figure [class]="cls() ? 'smap ' + cls() : 'smap'">
        <div class="smap__frame">
          <lfae-picture
            [src]="source"
            [preset]="'map'"
            [alt]="alt()"
            [sizes]="'(min-width: 64rem) 40vw, 100vw'"
            [loading]="'lazy'"
            [cls]="'smap__img'"
          />
          <lfae-icon name="map-pin" cls="smap__pin" />
        </div>
        <figcaption class="smap__credit">
          <a href="https://www.openstreetmap.org/copyright" rel="noopener"
            >{{ t()('church.mapCredit') }}<span aria-hidden="true"> ↗</span
            ><span class="sr-only">{{ t()('a11y.externalSite') }}</span></a
          >
        </figcaption>
      </figure>
    } @else {
      <lfae-map-placeholder [locale]="locale()" [cls]="cls()" />
    }`,
})
export class StreetMap {
  readonly locale = input.required<Locale>();
  readonly churchId = input.required<string>();
  readonly address = input<string | undefined>();
  readonly cls = input<string>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly source = computed(() => {
    const path = `src/assets/maps/${this.churchId()}.webp`;
    return path in manifest ? path : undefined;
  });
  protected readonly alt = computed(() => {
    const address = this.address();
    return address ? this.t()('church.streetMapAlt').replace('{address}', address) : '';
  });
}

interface Credit {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}
const creditList = credits as Record<string, Credit | undefined>;

/**
 * Event artwork: the event's own image; else the default picture of its city with dates and place
 * as HTML text and the photo credit; else a brand panel with dates and place.
 */
@Component({
  selector: 'lfae-event-art',
  styleUrl: './event-art.css',
  imports: [Picture, SvgAsset],
  template: `@if (d().image; as image) {
      <lfae-picture
        [src]="image"
        [preset]="'photo'"
        [alt]="imageAlt()"
        [sizes]="'(min-width: 48rem) 40vw, 100vw'"
        [loading]="priority() ? 'eager' : 'lazy'"
        [cls]="'event-art event-art--image'"
      />
    } @else {
      <figure class="event-art__figure">
        <div
          [class]="
            photo() ? 'event-art surface-inverse event-art--photo' : 'event-art surface-inverse'
          "
          aria-hidden="true"
        >
          @if (photo(); as photo) {
            <lfae-picture
              [src]="photo.src"
              [preset]="'photo'"
              [sizes]="'(min-width: 48rem) 40vw, 100vw'"
              [loading]="priority() ? 'eager' : 'lazy'"
              [cls]="'event-art__photo'"
            />
          } @else {
            <lfae-svg-asset name="crown-watermark" cls="event-art__crown" [ariaHidden]="false" />
          }
          <p class="event-art__days">{{ sameMonth() ? days() : range() }}</p>
          @if (sameMonth()) {
            <p class="event-art__month">{{ month() }}</p>
          }
          <p class="event-art__place">{{ place() }}</p>
        </div>
        @if (photo(); as photo) {
          <figcaption class="event-art__credit">
            {{ t()('events.photoCredit') }}
            @if (creditLinks()) {
              <a [href]="photo.source" rel="noopener"
                >{{ photo.author }}<span class="sr-only"> {{ t()('a11y.externalSite') }}</span></a
              >,
              <a [href]="photo.licenseUrl" rel="noopener"
                >{{ photo.license }}<span class="sr-only"> {{ t()('a11y.externalSite') }}</span></a
              >
            } @else {
              {{ photo.author }}, {{ photo.license }}
            }
            · Wikimedia Commons
          </figcaption>
        }
      </figure>
    }`,
})
export class EventArt {
  readonly event = input.required<Entry<EventData>>();
  readonly locale = input.required<Locale>();
  readonly priority = input(false);
  /** Link the photo credit (detail page). Cards are links themselves, so their credit is text. */
  readonly creditLinks = input(false);

  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly d = computed(() => this.event().data);
  private readonly intl = computed(() => localeMeta[this.locale()].intl);
  protected readonly imageAlt = computed(
    () => this.d().imageAlt?.[this.locale()] ?? this.d().imageAlt?.pt ?? '',
  );
  protected readonly month = computed(() =>
    new Intl.DateTimeFormat(this.intl(), { month: 'long', timeZone: 'UTC' }).format(
      this.d().startDate,
    ),
  );
  protected readonly days = computed(() => {
    const d = this.d();
    return d.endDate && d.endDate.getTime() !== d.startDate.getTime()
      ? `${d.startDate.getUTCDate()}–${d.endDate.getUTCDate()}`
      : `${d.startDate.getUTCDate()}`;
  });
  protected readonly sameMonth = computed(() => {
    const d = this.d();
    return !d.endDate || d.endDate.getUTCMonth() === d.startDate.getUTCMonth();
  });
  protected readonly range = computed(() => formatDateRange(this.d(), this.intl()));
  protected readonly place = computed(
    () => this.d().location[this.locale()] ?? this.d().location.pt,
  );
  /** Default city picture (DECISIONS §20), as src/lib/eventArt.ts: needs the file and a credit. */
  protected readonly photo = computed(() => {
    const d = this.d();
    if (d.image) return undefined;
    const city = eventArtCity(d.artwork, d.church);
    const src = `src/assets/images/events/${city}.jpg`;
    const credit = city ? creditList[city] : undefined;
    return city && credit && src in manifest ? { src, ...credit } : undefined;
  });
}
