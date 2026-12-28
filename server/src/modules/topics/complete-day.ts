import { TOPIC_MODE } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { scheduleNextDay } from '../../core/planning/schedule-next-day';
import type { IPlanDayRepository } from './plan-day.repository';
import type { Topic } from './topic.repository';

export interface CompleteDayRequest {
  readonly topic: Topic;
  readonly lessonId: string;
  readonly scorePercent: number;
  readonly today: CalendarDate;
}

/** Completes the day of a lesson and sets when the next day of the plan opens. */
export async function completeDay(
  planDayRepository: IPlanDayRepository,
  { topic, lessonId, scorePercent, today }: CompleteDayRequest,
): Promise<void> {
  const { id, dayNumber } = await planDayRepository.getForLesson(lessonId);
  if (topic.mode === TOPIC_MODE.SINGLE_LESSON) {
    await planDayRepository.complete(id);
    return;
  }
  const days = await planDayRepository.getForTopics([topic.id]);
  const { revisionDate, unlockDate } = scheduleNextDay({
    scorePercent,
    today,
    daysLeft: days.filter((day) => day.dayNumber > dayNumber).length,
    targetDate: topic.targetDate ?? undefined,
  });
  await planDayRepository.complete(id, revisionDate);
  await planDayRepository.setUnlockDate(topic.id, dayNumber + 1, unlockDate);
}
