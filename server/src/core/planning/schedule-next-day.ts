import { REVISION_DAY_BELOW_PERCENT } from '../../common/constants/topics';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';

export interface NextDaySchedule {
  readonly unlockDate: CalendarDate;
  /** Present only when a low score puts a revision day before the next day. */
  readonly revisionDate?: CalendarDate;
}

/** When the next day of a plan opens after a day was completed today. */
export function scheduleNextDay(scorePercent: number, today: CalendarDate): NextDaySchedule {
  const tomorrow = addDays(today, 1);
  if (scorePercent >= REVISION_DAY_BELOW_PERCENT) {
    return { unlockDate: tomorrow };
  }
  return { revisionDate: tomorrow, unlockDate: addDays(tomorrow, 1) };
}
