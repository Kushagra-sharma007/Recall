import { PLAN_DAY_STATUS, type PlanDayStatus } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { PlanDayRecord } from './plan-day.model';

/** A locked day opens by itself on its unlock date, so nothing has to run at midnight. */
export function getPlanDayStatus(
  { status, unlockDate }: Pick<PlanDayRecord, 'status' | 'unlockDate'>,
  today: CalendarDate,
): PlanDayStatus {
  const isUnlocked = unlockDate !== undefined && unlockDate <= today;
  return status === PLAN_DAY_STATUS.LOCKED && isUnlocked ? PLAN_DAY_STATUS.AVAILABLE : status;
}
