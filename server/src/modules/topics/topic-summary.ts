import type { DayCounts } from './count-days';
import type { Topic } from './topic.repository';
import type { TopicSummary } from './topic.types';

const NO_DAYS: DayCounts = { completedDays: 0, totalDays: 0 };

export function toTopicSummary(topic: Topic, dayCounts: DayCounts = NO_DAYS): TopicSummary {
  const { completedDays, totalDays } = dayCounts;
  return {
    topicId: topic.id,
    title: topic.title,
    mode: topic.mode,
    targetDate: topic.targetDate ?? undefined,
    completedDays,
    totalDays,
  };
}
