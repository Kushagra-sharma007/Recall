import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { PlanDay } from './plan-day.repository';
import type { Topic } from './topic.repository';

interface PlanProgress {
  readonly topic: Pick<Topic, 'targetDate'>;
  readonly days: readonly Pick<PlanDay, 'status' | 'unlockDate'>[];
  readonly today: CalendarDate;
}

/**
 * The date the next day opens, when that is after the target date. No pace finishes such a plan on
 * time, for example after a revision day.
 */
export function getLateOpenDate({ topic, days, today }: PlanProgress): CalendarDate | undefined {
  const { targetDate } = topic;
  const nextDay = days.find((day) => day.status !== PLAN_DAY_STATUS.COMPLETED);
  if (!targetDate || targetDate < today || !nextDay?.unlockDate) {
    return undefined;
  }
  return nextDay.unlockDate > targetDate ? nextDay.unlockDate : undefined;
}
