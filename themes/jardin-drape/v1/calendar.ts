/**
 * "Add to calendar": an .ics file for the guest's phone, as the owner's design made it (a six-hour event at the
 * wedding's start, Baghdad time as the platform gives it). Built in the browser; nothing is sent anywhere.
 */
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

/** iCalendar text escapes commas, semicolons and backslashes. */
const text = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, ' ');

export function calendarHref(startsAt: string | null, title: string, place: string | undefined): string | null {
  if (!startsAt) return null;
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return null;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bahja//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(start)}@bahjaaa.com`,
    `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(+start + 6 * 3600_000))}`,
    `SUMMARY:${text(title)}`,
    ...(place ? [`LOCATION:${text(place)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
}
