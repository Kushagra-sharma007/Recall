import { MILLISECONDS_PER_DAY } from '../constants/time';

/** A day without a time, as "YYYY-MM-DD". Two of them can be compared with < and >. */
export type CalendarDate = string;

export const CALENDAR_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const CALENDAR_DATE_LENGTH = 'YYYY-MM-DD'.length;

/** The day it is in the time zone at that moment; the same moment can be two different days. */
export function getCalendarDate(moment: Date, timeZone: string): CalendarDate {
  // The en-CA locale writes dates as "YYYY-MM-DD".
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(moment);
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const result = toUtcDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, CALENDAR_DATE_LENGTH);
}

export function getDaysBetween(from: CalendarDate, to: CalendarDate): number {
  return (toUtcDate(to).getTime() - toUtcDate(from).getTime()) / MILLISECONDS_PER_DAY;
}

export function isSunday(date: CalendarDate): boolean {
  return toUtcDate(date).getUTCDay() === 0;
}

function toUtcDate(date: CalendarDate): Date {
  const utcDate = new Date(date);
  // JavaScript reads other forms such as "2026-1-5" in local time, which can move the date by a day.
  if (!CALENDAR_DATE_PATTERN.test(date) || Number.isNaN(utcDate.getTime())) {
    throw new RangeError(`"${date}" is not a date in the form YYYY-MM-DD`);
  }
  return utcDate;
}
