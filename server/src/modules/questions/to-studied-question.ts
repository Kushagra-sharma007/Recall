import { getCalendarDate } from '../../common/utils/calendar-date';
import type { StudiedQuestion } from '../../core/memory/memory-calculator';
import type { SavedQuestion } from './question.repository';

/** A question is created when the brain dump is checked, so that is the first time it was studied. */
export function toStudiedQuestion(
  { reviewStep, lastGrade, lastReviewDate, createdAt }: SavedQuestion,
  timeZone: string,
): StudiedQuestion {
  const lastStudyDate = lastReviewDate ?? getCalendarDate(createdAt, timeZone);
  return { reviewStep, lastGrade, lastStudyDate };
}
