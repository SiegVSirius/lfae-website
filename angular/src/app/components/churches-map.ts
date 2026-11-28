/**
 * Overview map for the Churches page (same SVG as src/components/ui/ChurchesMap.astro), drawn at
 * build time from Natural Earth data (`world-atlas`, public domain): land, borders and one dot per
 * church. No third-party request; an image with a localized label listing the cities.
 */
import { Component, computed, input } from '@angular/core';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, Geometry } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';
import type { Locale } from '../../../../src/i18n/config';
import { useTranslations } from '../../../../src/i18n/utils';
import type { ChurchData } from '../../../../src/lib/contentSchema';
import type { Entry } from '../content';

/** SVG drawing units (the SVG scales to its container). */
const W = 600;
const H = 450;
const PIN = 8;

const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const countries = feature(topo, topo.objects.countries).features;
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);

// Frame: south-west Iberia to southern Germany, with a margin around the churches.
const frame: Feature<Geometry> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'MultiPoint',
    coordinates: [
      [-10.5, 36],
      [12.5, 51.5],
    ],
  },
};
const projection = geoMercator()
  .fitExtent(
    [
      [0, 0],
      [W, H],
    ],
    frame,
  )
  .clipExtent([
    [0, 0],
    [W, H],
  ]);
const path = geoPath(projection).digits(1);
const withChurch = new Set(['Portugal', 'Spain', 'Germany']);
const land = countries
  .map((c) => ({ d: path(c) ?? '', home: withChurch.has(c.properties.name) }))
  .filter((c) => c.d);
const borderPath = path(borders) ?? '';

@Component({
  selector: 'lfae-churches-map',
  styleUrl: './churches-map.css',
  template: `<div class="cmap" role="img" [attr.aria-label]="label()">
    <svg [attr.viewBox]="viewBox" aria-hidden="true" focusable="false">
      @for (c of land; track $index) {
        <path [attr.class]="c.home ? 'cmap__land cmap__land--home' : 'cmap__land'" [attr.d]="c.d" />
      }
      <path class="cmap__borders" [attr.d]="borderPath"></path>
      @for (d of dots(); track d.id) {
        <circle
          class="cmap__pin"
          [attr.cx]="d.x"
          [attr.cy]="d.y"
          [attr.r]="pin"
          [attr.data-church]="d.id"
        />
      }
    </svg>
  </div>`,
})
export class ChurchesMap {
  readonly locale = input.required<Locale>();
  readonly churches = input.required<Entry<ChurchData>[]>();
  protected readonly viewBox = `0 0 ${W} ${H}`;
  protected readonly land = land;
  protected readonly borderPath = borderPath;
  protected readonly pin = PIN;
  protected readonly dots = computed(() =>
    this.churches().flatMap((c) => {
      if (!c.data.coordinates) return [];
      const point = projection([c.data.coordinates.lng, c.data.coordinates.lat]);
      return point ? [{ x: Math.round(point[0]), y: Math.round(point[1]), id: c.id }] : [];
    }),
  );
  protected readonly label = computed(() =>
    useTranslations(this.locale())('church.mapLabel').replace(
      '{cities}',
      new Intl.ListFormat(this.locale(), { type: 'conjunction' }).format(
        this.churches().map((c) => c.data.city),
      ),
    ),
  );
}
