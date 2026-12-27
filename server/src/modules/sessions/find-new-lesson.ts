import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import type { CalendarDate } from '../../common/utils/calendar-date';
import { getPlanDayStatus } from '../topics/plan-day-status';
import type { PlanDay } from '../topics/plan-day.repository';
import type { Topic } from '../topics/topic.repository';
import type { SessionLesson } from './session.types';

interface LessonSearch {
  /** The first topic with an open day wins. */
  readonly topics: readonly Topic[];
  readonly days: readonly PlanDay[];
  readonly today: CalendarDate;
}

export function findNewLesson({ topics, days, today }: LessonSearch): SessionLesson | undefined {
  const openDays = days.filter((day) => getPlanDayStatus(day, today) === PLAN_DAY_STATUS.AVAILABLE);
  for (const { id: topicId, title: topicTitle, mode } of topics) {
    const day = openDays.find((openDay) => openDay.topicId === topicId);
    if (day !== undefined) {
      const subtopicTitles = day.subtopics.map((subtopic) => subtopic.title);
      return { topicId, topicTitle, mode, dayNumber: day.dayNumber, subtopicTitles };
    }
  }
  return undefined;
}
