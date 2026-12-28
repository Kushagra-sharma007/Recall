import { QUESTION_MINUTES } from '../../common/constants/session';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { QuestionRecord } from './question.model';

type ScheduledQuestion = Pick<QuestionRecord, 'type' | 'nextReviewDate'>;

/** How many questions of one type are planned on one date. */
export interface PlannedQuestions extends ScheduledQuestion {
  count: number;
}

export function toPlannedQuestions({ type, nextReviewDate }: ScheduledQuestion): PlannedQuestions {
  return { type, nextReviewDate, count: 1 };
}

/** How many minutes of questions are planned on each date. */
export function addUpPlannedMinutes(
  plannedQuestions: readonly PlannedQuestions[],
): Map<CalendarDate, number> {
  const plannedMinutes = new Map<CalendarDate, number>();
  for (const { type, nextReviewDate, count } of plannedQuestions) {
    const minutesSoFar = plannedMinutes.get(nextReviewDate) ?? 0;
    plannedMinutes.set(nextReviewDate, minutesSoFar + count * QUESTION_MINUTES[type]);
  }
  return plannedMinutes;
}
