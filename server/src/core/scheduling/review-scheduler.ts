import type { Grade } from '../../common/constants/grading';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import type { BalanceRequest, LoadBalancer } from './load-balancer';
import type { IRevisionStrategy } from './revision-strategy';
import type { TargetDateLimit, TargetDateLimiter } from './target-date-limiter';

export type ReviewWindow = Omit<TargetDateLimit, 'reviewDate'>;
export type SchedulingContext = Omit<BalanceRequest, 'reviewDate'>;

export interface ReviewSchedule {
  readonly reviewStep: number;
  readonly nextReviewDate: CalendarDate;
}

export class ReviewScheduler {
  constructor(
    private readonly strategy: IRevisionStrategy,
    private readonly targetDateLimiter: TargetDateLimiter,
    private readonly loadBalancer: LoadBalancer,
  ) {}

  scheduleAfterGrade(
    currentStep: number,
    grade: Grade,
    context: SchedulingContext,
  ): ReviewSchedule {
    const reviewStep = this.strategy.getNextStep(currentStep, grade);
    return { reviewStep, nextReviewDate: this.recommendDate(reviewStep, context) };
  }

  recommendDate(reviewStep: number, context: SchedulingContext): CalendarDate {
    const reviewDate = this.getDateInDays(this.strategy.getIntervalDays(reviewStep), context);
    return this.loadBalancer.balance({ ...context, reviewDate });
  }

  /** For a review that was planned before the topic got an earlier target date. */
  moveBeforeTargetDate(reviewDate: CalendarDate, context: SchedulingContext): CalendarDate {
    const allowedDate = this.targetDateLimiter.limit({ ...context, reviewDate });
    return this.loadBalancer.balance({ ...context, reviewDate: allowedDate });
  }

  /** Not load balanced, so it also serves the days a learner picks. */
  getDateInDays(days: number, window: ReviewWindow): CalendarDate {
    const reviewDate = addDays(window.today, days);
    return this.targetDateLimiter.limit({ ...window, reviewDate });
  }

  isAllowedDate(reviewDate: CalendarDate, window: ReviewWindow): boolean {
    return this.targetDateLimiter.isAllowed({ ...window, reviewDate });
  }
}
