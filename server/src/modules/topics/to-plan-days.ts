import { PLAN_DAY_STATUS, type PlanDayStatus } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { SizedDay } from '../../core/planning/plan-sizer';
import type { PlanDayRecord } from './plan-day.model';

interface FirstDay {
  readonly dayNumber: number;
  readonly status: PlanDayStatus;
  readonly unlockDate?: CalendarDate;
}

/** The first day of a new plan can be studied right away. */
const OPEN_FIRST_DAY: FirstDay = { dayNumber: 1, status: PLAN_DAY_STATUS.AVAILABLE };

/** Days that are ready to be saved. Every day after the first one is locked. */
export function toPlanDays(
  topicId: string,
  days: readonly SizedDay[],
  firstDay = OPEN_FIRST_DAY,
): PlanDayRecord[] {
  return days.map(({ subtopics, minutes }, index) => ({
    topicId,
    subtopics: [...subtopics],
    estimatedMinutes: minutes,
    ...(index === 0 ? firstDay : toLockedDay(firstDay.dayNumber + index)),
  }));
}

function toLockedDay(dayNumber: number): FirstDay {
  return { dayNumber, status: PLAN_DAY_STATUS.LOCKED };
}
