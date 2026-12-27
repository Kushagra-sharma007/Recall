import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import type { PlanDay } from './plan-day.repository';
import type { Topic } from './topic.repository';
import type { TopicSummary } from './topic.types';

export function toTopicSummary(topic: Topic, days: readonly PlanDay[]): TopicSummary {
  return {
    topicId: topic.id,
    title: topic.title,
    mode: topic.mode,
    targetDate: topic.targetDate ?? undefined,
    completedDays: days.filter((day) => day.status === PLAN_DAY_STATUS.COMPLETED).length,
    totalDays: days.length,
  };
}
