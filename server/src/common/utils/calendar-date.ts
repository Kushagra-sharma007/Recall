import { MILLISECONDS_PER_DAY } from '../constants/time';

/** A day without a time, as "YYYY-MM-DD". Two of them can be compared with < and >. */
export type CalendarDate = string;

const CALENDAR_DATE_LENGTH = 'YYYY-MM-DD'.length;

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, CALENDAR_DATE_LENGTH);
}

export function getDaysBetween(from: CalendarDate, to: CalendarDate): number {
  return (new Date(to).getTime() - new Date(from).getTime()) / MILLISECONDS_PER_DAY;
}
