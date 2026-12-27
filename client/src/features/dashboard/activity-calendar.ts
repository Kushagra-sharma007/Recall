import { addDays, format, parseISO, startOfWeek, subDays } from 'date-fns';

import { ACTIVITY_CALENDAR_DAYS, DAYS_PER_WEEK } from '@/constants/dashboard';
import { toCalendarDate } from '@/lib/calendar-date';

import type { ActivityDay } from './types';

/** A day of the activity calendar. Each week is a column that starts on Sunday. */
export interface CalendarDay extends ActivityDay {
  column: number;
  row: number;
}

export interface MonthLabel {
  name: string;
  column: number;
}

export interface WeekDay {
  date: string;
  /** For example "M". */
  letter: string;
  isStudied: boolean;
}

/** The last year, with a count of 0 for a day without activity. */
export function getCalendarDays(activity: readonly ActivityDay[], today: string): CalendarDay[] {
  const countByDate = new Map(activity.map(({ date, count }) => [date, count]));
  const firstDay = subDays(parseISO(today), ACTIVITY_CALENDAR_DAYS - 1);

  return Array.from({ length: ACTIVITY_CALENDAR_DAYS }, (_, index) => {
    const date = toCalendarDate(addDays(firstDay, index));
    const position = firstDay.getDay() + index;
    return {
      date,
      count: countByDate.get(date) ?? 0,
      column: Math.floor(position / DAYS_PER_WEEK) + 1,
      row: (position % DAYS_PER_WEEK) + 1,
    };
  });
}

/** Each month is named above the week in which it starts. */
export function getMonthLabels(days: readonly CalendarDay[]): MonthLabel[] {
  return days
    .filter(({ date }) => date.endsWith('-01'))
    .map(({ date, column }) => ({ name: format(parseISO(date), 'MMM'), column }));
}

/** This week from Monday to Sunday. */
export function getThisWeek(activity: readonly ActivityDay[], today: string): WeekDay[] {
  const studiedDates = new Set(activity.map(({ date }) => date));
  const monday = startOfWeek(parseISO(today), { weekStartsOn: 1 });

  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => {
    const day = addDays(monday, index);
    const date = toCalendarDate(day);
    return { date, letter: format(day, 'EEEEE'), isStudied: studiedDates.has(date) };
  });
}
