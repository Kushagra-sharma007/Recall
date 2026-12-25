import { addDays, type CalendarDate } from '../../common/utils/calendar-date';

export interface Streak {
  readonly days: number;
  /** Missing until the learner studies for the first time. */
  readonly lastActiveDate?: CalendarDate;
}

export function addActiveDay(streak: Streak, today: CalendarDate): Streak {
  if (wasActiveSince(today, streak)) {
    return streak;
  }
  return { days: getCurrentStreakDays(streak, today) + 1, lastActiveDate: today };
}

export function getCurrentStreakDays(streak: Streak, today: CalendarDate): number {
  const yesterday = addDays(today, -1);
  return wasActiveSince(yesterday, streak) ? streak.days : 0;
}

function wasActiveSince(date: CalendarDate, { lastActiveDate }: Streak): boolean {
  return lastActiveDate !== undefined && lastActiveDate >= date;
}
