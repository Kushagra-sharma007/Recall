import { differenceInCalendarDays, format, parseISO } from 'date-fns';

/** Turns "2026-12-23" into "23 Dec". */
export function formatDayAndMonth(calendarDate: string): string {
  return format(parseISO(calendarDate), 'd MMM');
}

/** Turns "2026-12-23" into "Wed, 23 Dec 2026". */
export function formatFullDate(calendarDate: string): string {
  return format(parseISO(calendarDate), 'EEE, d MMM yyyy');
}

/** Turns "2026-12-23" into "Wednesday, 23 December". */
export function formatLongDay(calendarDate: string): string {
  return format(parseISO(calendarDate), 'EEEE, d MMMM');
}

/** Turns a date into "today", "tomorrow" or "Tue, 15 Dec". A date that has passed is due today. */
export function formatUpcomingDay(calendarDate: string): string {
  const date = parseISO(calendarDate);
  const daysAhead = differenceInCalendarDays(date, new Date());
  if (daysAhead <= 0) {
    return 'today';
  }
  return daysAhead === 1 ? 'tomorrow' : format(date, 'EEE, d MMM');
}

/** Turns a day picked in a calendar into "2026-12-23", the way the API writes dates. */
export function toCalendarDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}
