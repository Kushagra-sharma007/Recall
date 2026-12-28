import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { getPlanDayStatus } from './plan-day-status';
import type { PlanDay } from './plan-day.repository';

/**
 * The next day can be studied before its date when the day before it is completed. After a low
 * score the revision day comes first.
 */
export function canOpenEarly(
  day: Pick<PlanDay, 'status' | 'unlockDate'>,
  previousDay: Pick<PlanDay, 'status' | 'revisionDate'> | undefined,
  today: CalendarDate,
): boolean {
  return (
    getPlanDayStatus(day, today) === PLAN_DAY_STATUS.LOCKED &&
    previousDay?.status === PLAN_DAY_STATUS.COMPLETED &&
    previousDay.revisionDate === undefined
  );
}
