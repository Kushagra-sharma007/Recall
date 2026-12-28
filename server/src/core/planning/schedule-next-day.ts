import { REVISION_DAY_BELOW_PERCENT } from '../../common/constants/topics';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';

export interface CompletedDay {
  readonly scorePercent: number;
  readonly today: CalendarDate;
  /** How many days of the plan are still to be studied. */
  readonly daysLeft: number;
  readonly targetDate?: CalendarDate;
}

export interface NextDaySchedule {
  readonly unlockDate: CalendarDate;
  /** Present only when a low score puts a revision day before the next day. */
  readonly revisionDate?: CalendarDate;
}

/** When the next day of a plan opens after a day was completed today. */
export function scheduleNextDay(completedDay: CompletedDay): NextDaySchedule {
  const tomorrow = addDays(completedDay.today, 1);
  if (completedDay.scorePercent >= REVISION_DAY_BELOW_PERCENT || !hasTimeToRevise(completedDay)) {
    return { unlockDate: tomorrow };
  }
  return { revisionDate: tomorrow, unlockDate: addDays(tomorrow, 1) };
}

/** A revision day must not push the end of the plan past a target date that is still ahead. */
function hasTimeToRevise({ today, daysLeft, targetDate }: CompletedDay): boolean {
  if (targetDate === undefined || targetDate < today) {
    return true;
  }
  const revisionDate = addDays(today, 1);
  return addDays(revisionDate, daysLeft) <= targetDate;
}
