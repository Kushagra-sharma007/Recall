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
export function formatUpcomingDay(calendarDate: string, today: string): string {
  const date = parseISO(calendarDate);
  const daysAhead = differenceInCalendarDays(date, parseISO(today));
  if (daysAhead <= 0) {
    return 'today';
  }
  return daysAhead === 1 ? 'tomorrow' : format(date, 'EEE, d MMM');
}

/** The day it is now in a time zone, as "2026-12-23". Without one it is the day of this device. */
export function getToday(timeZone?: string): string {
  // The en-CA locale writes dates as "YYYY-MM-DD".
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Turns a day picked in a calendar into "2026-12-23", the way the API writes dates. */
export function toCalendarDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}
