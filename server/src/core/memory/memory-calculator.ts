import { FULL_PERCENT, type Grade } from '../../common/constants/grading';
import { STARTING_STRENGTH } from '../../common/constants/memory';
import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { getDaysBetween, type CalendarDate } from '../../common/utils/calendar-date';
import type { IRevisionStrategy } from '../scheduling/revision-strategy';

export interface StudiedQuestion {
  readonly reviewStep: number;
  /** The date of the last review, or of the brain dump before the first review. */
  readonly lastStudyDate: CalendarDate;
  /** Missing until the first review. */
  readonly lastGrade?: Grade;
}

export class MemoryCalculator {
  constructor(private readonly strategy: IRevisionStrategy) {}

  calculateTopicPercent(questions: readonly StudiedQuestion[], today: CalendarDate): number {
    if (questions.length === 0) {
      return 0;
    }
    const totalStrength = questions.reduce(
      (total, question) => total + this.calculateStrength(question, today),
      0,
    );
    return Math.round((totalStrength / questions.length) * FULL_PERCENT);
  }

  private calculateStrength(question: StudiedQuestion, today: CalendarDate): number {
    // After a time zone change the last study date can be tomorrow.
    const daysSinceStudy = Math.max(0, getDaysBetween(question.lastStudyDate, today));
    const intervalDays = this.strategy.getIntervalDays(question.reviewStep);
    return getStartingStrength(question) * Math.exp(-daysSinceStudy / intervalDays);
  }
}

function getStartingStrength({ lastGrade, reviewStep }: StudiedQuestion): number {
  if (lastGrade !== undefined) {
    return STARTING_STRENGTH[lastGrade];
  }
  const wasRemembered = reviewStep === FIRST_REVIEW_STEP.REMEMBERED;
  return wasRemembered ? STARTING_STRENGTH.CORRECT : STARTING_STRENGTH.WRONG;
}
