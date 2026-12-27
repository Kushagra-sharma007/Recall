import { format, parseISO } from 'date-fns';

/** Turns "2026-12-23" into "23 Dec". */
export function formatDayAndMonth(calendarDate: string): string {
  return format(parseISO(calendarDate), 'd MMM');
}

/** Turns "2026-12-23" into "Wed, 23 Dec 2026". */
export function formatFullDate(calendarDate: string): string {
  return format(parseISO(calendarDate), 'EEE, d MMM yyyy');
}

/** Turns a day picked in a calendar into "2026-12-23", the way the API writes dates. */
export function toCalendarDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}
