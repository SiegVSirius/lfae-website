// Relative import (not '@/…') so unit tests can import this module directly.
import { siteTimeZone } from '../i18n/config';

export interface EventDates {
  startDate: Date;
  endDate?: Date | undefined;
}

/** `YYYY-MM-DD` of an instant in the site time zone. */
export function dayKey(date: Date, timeZone = siteTimeZone): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * An event is upcoming until the end of its last day (site time zone).
 * Dates in content are calendar days (parsed as UTC midnight), so compare as `YYYY-MM-DD`.
 */
export function isUpcoming(event: EventDates, now: Date = new Date()): boolean {
  const lastDay = (event.endDate ?? event.startDate).toISOString().slice(0, 10);
  return lastDay >= dayKey(now);
}

export function byStartDate(a: EventDates, b: EventDates): number {
  return a.startDate.getTime() - b.startDate.getTime();
}

/** Localized date or date range, e.g. "20–22 de agosto de 2027". Content dates are UTC days. */
export function formatDateRange(event: EventDates, intlLocale: string): string {
  const fmt = new Intl.DateTimeFormat(intlLocale, { dateStyle: 'long', timeZone: 'UTC' });
  const end = event.endDate;
  if (!end || end.getTime() === event.startDate.getTime()) return fmt.format(event.startDate);
  return fmt.formatRange(event.startDate, end);
}
