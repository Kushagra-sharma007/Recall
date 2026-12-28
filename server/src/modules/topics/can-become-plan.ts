import { TOPIC_MODE } from '../../common/constants/topics';
import type { PlanDay } from './plan-day.repository';
import type { Topic } from './topic.repository';

/** A single lesson with only one part cannot be spread over several days. */
export function canBecomePlan(
  topic: Pick<Topic, 'mode'>,
  days: readonly Pick<PlanDay, 'subtopics'>[],
): boolean {
  return topic.mode === TOPIC_MODE.SINGLE_LESSON && days.some((day) => day.subtopics.length > 1);
}
