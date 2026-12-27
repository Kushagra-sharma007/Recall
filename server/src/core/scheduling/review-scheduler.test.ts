import { GRADE } from '../../common/constants/grading';
import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { FixedIntervalStrategy } from './fixed-interval-strategy';
import { LoadBalancer } from './load-balancer';
import { ReviewScheduler } from './review-scheduler';
import { TargetDateLimiter } from './target-date-limiter';

const limiter = new TargetDateLimiter();
const scheduler = new ReviewScheduler(
  new FixedIntervalStrategy(),
  limiter,
  new LoadBalancer(limiter),
);

const today = '2026-12-24';
const context = {
  today,
  questionMinutes: 1.5,
  dailyMinutes: 20,
  plannedMinutes: new Map<string, number>(),
};

describe('ReviewScheduler.scheduleAfterGrade', () => {
  it('moves a correct answer to the next step of the ladder', () => {
    expect(scheduler.scheduleAfterGrade(1, GRADE.CORRECT, context)).toEqual({
      reviewStep: 2,
      nextReviewDate: '2026-12-31',
    });
  });

  it('repeats the same interval after a partial answer', () => {
    expect(scheduler.scheduleAfterGrade(1, GRADE.PARTIAL, context)).toEqual({
      reviewStep: 1,
      nextReviewDate: '2026-12-27',
    });
  });

  it('brings a wrong answer back tomorrow', () => {
    expect(scheduler.scheduleAfterGrade(3, GRADE.WRONG, context)).toEqual({
      reviewStep: 0,
      nextReviewDate: '2026-12-25',
    });
  });

  it('keeps the review before the target date without changing the step', () => {
    const targetContext = { ...context, targetDate: '2026-12-29' };

    expect(scheduler.scheduleAfterGrade(1, GRADE.CORRECT, targetContext)).toEqual({
      reviewStep: 2,
      nextReviewDate: '2026-12-28',
    });
  });
});

describe('ReviewScheduler.recommendDate', () => {
  it('brings a missed key point back tomorrow', () => {
    expect(scheduler.recommendDate(FIRST_REVIEW_STEP.MISSED, context)).toBe('2026-12-25');
  });

  it('brings a remembered key point back in 3 days', () => {
    expect(scheduler.recommendDate(FIRST_REVIEW_STEP.REMEMBERED, context)).toBe('2026-12-27');
  });

  it('avoids a full day', () => {
    const plannedMinutes = new Map([['2026-12-27', 20]]);

    expect(
      scheduler.recommendDate(FIRST_REVIEW_STEP.REMEMBERED, { ...context, plannedMinutes }),
    ).toBe('2026-12-26');
  });

  it('applies the target date before it avoids a full day', () => {
    const plannedMinutes = new Map([['2026-12-28', 20]]);
    const targetContext = { ...context, targetDate: '2026-12-29', plannedMinutes };

    expect(scheduler.recommendDate(2, targetContext)).toBe('2026-12-27');
  });
});

describe('ReviewScheduler dates chosen by the user', () => {
  it('counts the chosen number of days from today', () => {
    expect(scheduler.getDateInDays(3, { today })).toBe('2026-12-27');
  });

  it('keeps the chosen number of days before the target date', () => {
    expect(scheduler.getDateInDays(7, { today, targetDate: '2026-12-29' })).toBe('2026-12-28');
  });

  it('allows a custom date up to the target date', () => {
    expect(scheduler.isAllowedDate('2026-12-29', { today, targetDate: '2026-12-29' })).toBe(true);
  });

  it('refuses a custom date after the target date', () => {
    expect(scheduler.isAllowedDate('2026-12-30', { today, targetDate: '2026-12-29' })).toBe(false);
  });

  it('refuses today as a custom date', () => {
    expect(scheduler.isAllowedDate(today, { today })).toBe(false);
  });
});
