import { expect, test } from '@playwright/test';
import { byStartDate, formatDateRange, isUpcoming } from '../../src/lib/events';
import { locales } from '../../src/i18n/config';
import { staticRoutes } from '../../src/i18n/routes';
import { es } from '../../src/i18n/ui/es';
import { pt } from '../../src/i18n/ui/pt';
import { alternates, localizePath, switcherLinks, useTranslations } from '../../src/i18n/utils';

test.describe('route map', () => {
  test('static routes resolve with locale prefixes and trailing slashes', () => {
    expect(localizePath({ key: 'home' }, 'pt')).toBe('/');
    expect(localizePath({ key: 'home' }, 'es')).toBe('/es/');
    expect(localizePath({ key: 'beliefs' }, 'pt')).toBe('/sobre-nos/cremos/');
    expect(localizePath({ key: 'give' }, 'es')).toBe('/es/ofrendar/');
  });

  test('every static route exists in every launch locale and paths are unique', () => {
    const all = locales.flatMap((l) =>
      (Object.keys(staticRoutes) as (keyof typeof staticRoutes)[]).map((key) =>
        localizePath({ key }, l),
      ),
    );
    expect(all.every(Boolean)).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });

  test('dynamic routes use localized slugs; missing locale = no path', () => {
    const ref = { key: 'churchDetail' as const, slugs: { pt: 'lisboa', es: 'lisboa-es' }, id: 'x' };
    expect(localizePath(ref, 'pt')).toBe('/igrejas/lisboa/');
    expect(localizePath(ref, 'es')).toBe('/es/iglesias/lisboa-es/');
    const ptOnly = { key: 'eventDetail' as const, slugs: { pt: 'conf' }, id: 'y' };
    expect(localizePath(ptOnly, 'es')).toBeUndefined();
    expect(alternates(ptOnly).map((a) => a.locale)).toEqual(['pt']);
  });

  test('switcher links to the same page, or falls back to the other home', () => {
    const same = switcherLinks({ key: 'about' }, 'pt');
    expect(same.find((l) => l.locale === 'es')).toMatchObject({
      href: '/es/sobre-nosotros/',
      fallback: false,
      current: false,
    });
    const ptOnly = switcherLinks({ key: 'eventDetail', slugs: { pt: 'conf' }, id: 'y' }, 'pt');
    expect(ptOnly.find((l) => l.locale === 'es')).toMatchObject({ href: '/es/', fallback: true });
  });
});

test.describe('UI strings', () => {
  test('ES defines exactly the PT keys, none empty', () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(pt).sort());
    for (const dict of [pt, es]) {
      for (const [key, value] of Object.entries(dict)) expect(value.trim(), key).not.toBe('');
    }
  });

  test('t() fills placeholders', () => {
    const t = useTranslations('pt');
    expect(t('footer.copyright', { year: 2027 })).toBe('© 2027 Life for All Europe');
  });
});

test.describe('events', () => {
  const now = new Date('2027-08-21T22:30:00Z'); // 23:30 in Lisbon (WEST)

  test('an event stays upcoming until the end of its last day (Lisbon time)', () => {
    const d = (s: string) => new Date(`${s}T00:00:00Z`);
    expect(isUpcoming({ startDate: d('2027-08-20'), endDate: d('2027-08-21') }, now)).toBe(true);
    expect(isUpcoming({ startDate: d('2027-08-19'), endDate: d('2027-08-20') }, now)).toBe(false);
    expect(isUpcoming({ startDate: d('2027-08-21') }, now)).toBe(true);
    expect(isUpcoming({ startDate: d('2027-08-21') }, new Date('2027-08-21T23:30:00Z'))).toBe(
      false,
    );
  });

  test('sorting and date range formatting', () => {
    const a = { startDate: new Date('2027-01-01T00:00:00Z') };
    const b = { startDate: new Date('2027-02-01T00:00:00Z') };
    expect([b, a].sort(byStartDate)).toEqual([a, b]);
    const range = formatDateRange(
      { startDate: new Date('2027-08-20T00:00:00Z'), endDate: new Date('2027-08-22T00:00:00Z') },
      'pt-PT',
    );
    expect(range).toMatch(/20.*22.*agosto.*2027/);
  });
});
