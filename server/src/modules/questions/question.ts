import type { Grade } from '../../common/constants/grading';
import type { QuestionType } from '../../common/constants/questions';
import { QUESTION_MINUTES } from '../../common/constants/session';
import type { CalendarDate } from '../../common/utils/calendar-date';
import type { ReviewScheduler, SchedulingContext } from '../../core/scheduling/review-scheduler';
import type { ReviewState, SavedQuestion } from './question.repository';

export type ReviewContext = Omit<SchedulingContext, 'questionMinutes'>;

/** What the learner sees after answering: the right option or the model answer. */
export interface Solution {
  readonly correctOptionId?: string;
  readonly modelAnswer?: string;
}

/** A question in a review. Its step and dates change only through applyGrade and reschedule. */
export abstract class Question {
  readonly id: string;
  readonly topicId: string;
  readonly type: QuestionType;
  readonly explanation: string;
  private reviewState: ReviewState;

  protected constructor(saved: SavedQuestion) {
    const { reviewStep, nextReviewDate, lastGrade, lastReviewDate } = saved;
    this.id = saved.id;
    this.topicId = saved.topicId;
    this.type = saved.type;
    this.explanation = saved.explanation;
    this.reviewState = { reviewStep, nextReviewDate, lastGrade, lastReviewDate };
  }

  get nextReviewDate(): CalendarDate {
    return this.reviewState.nextReviewDate;
  }

  abstract getSolution(): Solution;

  isDue(today: CalendarDate): boolean {
    return this.nextReviewDate <= today;
  }

  applyGrade(grade: Grade, scheduler: ReviewScheduler, context: ReviewContext): void {
    const schedule = scheduler.scheduleAfterGrade(this.reviewState.reviewStep, grade, {
      ...context,
      questionMinutes: QUESTION_MINUTES[this.type],
    });
    this.reviewState = { ...schedule, lastGrade: grade, lastReviewDate: context.today };
  }

  /** Only the date follows the choice of the learner; the step on the ladder stays. */
  reschedule(nextReviewDate: CalendarDate): void {
    this.reviewState = { ...this.reviewState, nextReviewDate };
  }

  getReviewState(): ReviewState {
    return { ...this.reviewState };
  }
}
