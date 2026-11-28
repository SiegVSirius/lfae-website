/**
 * Every page: the layout (header, menus, footer, SEO head) around the template of the page —
 * the same choice as src/pages/[...path].astro (+ the two 404 pages).
 */
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import type { Locale } from '../../../src/i18n/config';
import type { RouteRef } from '../../../src/i18n/routes';
import { Layout } from './components/layout';
import { getAllEvents, getChurches, getPrograms } from './content';
import { routeRefOf, seoOf } from './page-meta';
import { Seo } from './seo';
import { pageFor, type PageRef } from './site-paths';
import {
  EventsTemplate,
  ChurchesTemplate,
  ChurchDetailTemplate,
  EventDetailTemplate,
} from './templates/places';
import { ContactTemplate, GiveTemplate, HomeTemplate, ResourcesTemplate } from './templates/others';
import {
  ContentPageTemplate,
  type ContentRouteKey,
  NotFoundTemplate,
  ProgramDetailTemplate,
  ProgramsTemplate,
} from './templates/simple';

@Component({
  selector: 'lfae-page',
  imports: [
    ChurchDetailTemplate,
    ChurchesTemplate,
    ContactTemplate,
    ContentPageTemplate,
    EventDetailTemplate,
    EventsTemplate,
    GiveTemplate,
    HomeTemplate,
    Layout,
    NotFoundTemplate,
    ProgramDetailTemplate,
    ProgramsTemplate,
    ResourcesTemplate,
  ],
  template: `<lfae-layout [locale]="locale" [routeRef]="routeRef">
    @switch (view) {
      @case ('notFound') {
        <lfae-not-found [locale]="locale" />
      }
      @case ('church') {
        <lfae-church-detail [locale]="locale" [church]="church!" />
      }
      @case ('event') {
        <lfae-event-detail [locale]="locale" [event]="event!" />
      }
      @case ('program') {
        <lfae-program-detail [locale]="locale" [program]="program!" />
      }
      @case ('home') {
        <lfae-home [locale]="locale" />
      }
      @case ('churches') {
        <lfae-churches [locale]="locale" />
      }
      @case ('events') {
        <lfae-events [locale]="locale" />
      }
      @case ('programs') {
        <lfae-programs [locale]="locale" />
      }
      @case ('resources') {
        <lfae-resources [locale]="locale" />
      }
      @case ('give') {
        <lfae-give [locale]="locale" />
      }
      @case ('contact') {
        <lfae-contact [locale]="locale" />
      }
      @default {
        <lfae-content-page [locale]="locale" [routeKey]="contentKey" />
      }
    }
  </lfae-layout>`,
})
export class Page {
  protected readonly locale: Locale;
  protected readonly routeRef: RouteRef;
  /** Template to show: the page kind, or the static route key. */
  protected readonly view: string;
  protected readonly contentKey: ContentRouteKey = 'about';
  protected readonly church;
  protected readonly event;
  protected readonly program;

  constructor() {
    const segments = inject(ActivatedRoute).snapshot.url.map((s) => s.path);
    const page: PageRef | undefined = pageFor(segments.join('/'));
    if (!page) throw new Error(`No page for /${segments.join('/')}`);
    this.locale = page.locale;
    this.routeRef = routeRefOf(page);
    this.view = page.kind === 'static' ? page.key : page.kind;
    if (page.kind === 'static' && ['about', 'beliefs', 'privacy', 'terms'].includes(page.key))
      this.contentKey = page.key as ContentRouteKey;
    const id = 'id' in page ? page.id : undefined;
    this.church = page.kind === 'church' ? getChurches().find((c) => c.id === id) : undefined;
    this.event = page.kind === 'event' ? getAllEvents().find((e) => e.id === id) : undefined;
    this.program = page.kind === 'program' ? getPrograms().find((p) => p.id === id) : undefined;
    inject(Seo).apply(seoOf(page));
  }
}
