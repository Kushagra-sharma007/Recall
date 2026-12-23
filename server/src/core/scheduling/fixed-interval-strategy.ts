import { GRADE, type Grade } from '../../common/constants/grading';
import { FIRST_REVIEW_STEP, REVIEW_INTERVAL_DAYS } from '../../common/constants/scheduling';
import type { IRevisionStrategy } from './revision-strategy';

const LAST_STEP = REVIEW_INTERVAL_DAYS.length - 1;

export class FixedIntervalStrategy implements IRevisionStrategy {
  getNextStep(currentStep: number, grade: Grade): number {
    if (grade === GRADE.CORRECT) {
      return Math.min(currentStep + 1, LAST_STEP);
    }
    if (grade === GRADE.PARTIAL) {
      return currentStep;
    }
    return FIRST_REVIEW_STEP.MISSED;
  }

  getIntervalDays(step: number): number {
    const intervalDays = REVIEW_INTERVAL_DAYS[step];
    if (intervalDays === undefined) {
      throw new RangeError(`Review step ${step} is not on the interval ladder`);
    }
    return intervalDays;
  }
}
