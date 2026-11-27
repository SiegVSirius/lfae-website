/**
 * iCalendar (.ics, RFC 5545) for an all-day event. Content dates are calendar days (UTC midnight);
 * DTEND is exclusive, so it is the day after the last day.
 */
export interface IcsEvent {
  uid: string;
  title: string;
  startDate: Date;
  endDate?: Date | undefined;
  location?: string | undefined;
  description?: string | undefined;
  url?: string | undefined;
  stamp?: Date;
}

const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
const stampUtc = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

/** Escapes text values (RFC 5545 §3.3.11). */
export function icsEscape(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** Folds lines longer than 75 octets (RFC 5545 §3.1). */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let current = '';
  for (const char of line) {
    const next = current + char;
    if (new TextEncoder().encode(next).length > (out.length === 0 ? 75 : 74)) {
      out.push(current);
      current = char;
    } else {
      current = next;
    }
  }
  out.push(current);
  return out.join('\r\n ');
}

export function buildIcs(event: IcsEvent): string {
  const end = new Date((event.endDate ?? event.startDate).getTime() + 24 * 60 * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Life for All Europe//lifeforall-europe.org//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.uid}`,
    `DTSTAMP:${stampUtc(event.stamp ?? new Date())}`,
    `DTSTART;VALUE=DATE:${ymd(event.startDate)}`,
    `DTEND;VALUE=DATE:${ymd(end)}`,
    `SUMMARY:${icsEscape(event.title)}`,
    ...(event.location ? [`LOCATION:${icsEscape(event.location)}`] : []),
    ...(event.description ? [`DESCRIPTION:${icsEscape(event.description)}`] : []),
    ...(event.url ? [`URL:${event.url}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
