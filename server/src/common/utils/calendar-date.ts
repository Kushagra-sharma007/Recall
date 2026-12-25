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
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, CALENDAR_DATE_LENGTH);
}

export function getDaysBetween(from: CalendarDate, to: CalendarDate): number {
  return (new Date(to).getTime() - new Date(from).getTime()) / MILLISECONDS_PER_DAY;
}
