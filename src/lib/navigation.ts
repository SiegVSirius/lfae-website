/**
 * Navigation model shared by Header, MobileMenu and Footer, so the three menus can't drift apart
 * (an audit finding). Launch scope (DECISIONS §2, §7, §8): Programs = CEAPE + Immersion only,
 * no Photos.
 */
import type { Locale, Localized } from '@/i18n/config';
import type { RouteRef } from '@/i18n/routes';
import { localizePath, pathTo, useTranslations } from '@/i18n/utils';

/** What the menus need from a program entry (Astro and Angular content entries both fit). */
export interface ProgramNavEntry {
  id: string;
  data: { slug: Localized<string>; title: Localized<string> };
}

export interface NavLink {
  label: string;
  href: string;
  /** Route key/ID used to mark the current page. */
  match: string;
}
export interface NavGroup {
  label: string;
  id: string;
  match: string[];
  links: NavLink[];
}
export type NavItem = NavLink | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => 'links' in item;

/** Identifier of a page for "current page" matching. */
export function refId(ref: RouteRef): string {
  return 'id' in ref ? `${ref.key}:${ref.id}` : ref.key;
}

export function programLinks(programs: ProgramNavEntry[], locale: Locale): NavLink[] {
  return programs.flatMap((p) => {
    const href = localizePath({ key: 'programDetail', slugs: p.data.slug, id: p.id }, locale);
    const label = p.data.title[locale];
    return href && label ? [{ label, href, match: `programDetail:${p.id}` }] : [];
  });
}

export function mainNav(locale: Locale, programs: ProgramNavEntry[]): NavItem[] {
  const t = useTranslations(locale);
  return [
    { label: t('nav.churches'), href: pathTo('churches', locale), match: 'churches' },
    { label: t('nav.events'), href: pathTo('events', locale), match: 'events' },
    {
      label: t('nav.programs'),
      id: 'programs',
      match: ['programs', 'programDetail'],
      links: [
        { label: t('nav.programsAll'), href: pathTo('programs', locale), match: 'programs' },
        ...programLinks(programs, locale),
      ],
    },
    { label: t('nav.resources'), href: pathTo('resources', locale), match: 'resources' },
    {
      label: t('nav.about'),
      id: 'about',
      match: ['about', 'beliefs', 'contact'],
      links: [
        { label: t('nav.aboutUs'), href: pathTo('about', locale), match: 'about' },
        { label: t('nav.beliefs'), href: pathTo('beliefs', locale), match: 'beliefs' },
        { label: t('nav.contact'), href: pathTo('contact', locale), match: 'contact' },
      ],
    },
  ];
}

/** True if `current` (a refId) belongs to the item. Detail pages match their section key. */
export function isCurrent(match: string, current: string): boolean {
  return current === match || current.startsWith(`${match}:`);
}
