import { QUESTION_MINUTES } from '../../common/constants/session';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { Question } from './question.repository';

/** How many minutes of questions are planned on each date. */
export function addUpPlannedMinutes(
  questions: readonly Pick<Question, 'type' | 'nextReviewDate'>[],
): Map<CalendarDate, number> {
  const plannedMinutes = new Map<CalendarDate, number>();
  for (const { type, nextReviewDate } of questions) {
    const minutesSoFar = plannedMinutes.get(nextReviewDate) ?? 0;
    plannedMinutes.set(nextReviewDate, minutesSoFar + QUESTION_MINUTES[type]);
  }
  return plannedMinutes;
}
