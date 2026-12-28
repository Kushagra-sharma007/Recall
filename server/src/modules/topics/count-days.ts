import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import type { PlanDayRecord } from './plan-day.model';
import type { TopicSummary } from './topic.types';

export type DayCounts = Readonly<Pick<TopicSummary, 'completedDays' | 'totalDays'>>;

export function countDays(days: readonly Pick<PlanDayRecord, 'status'>[]): DayCounts {
  return {
    completedDays: days.filter((day) => day.status === PLAN_DAY_STATUS.COMPLETED).length,
    totalDays: days.length,
  };
}
