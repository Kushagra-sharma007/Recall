import type { Grade } from '../../common/constants/grading';

export interface IRevisionStrategy {
  getNextStep(currentStep: number, grade: Grade): number;
  getIntervalDays(step: number): number;
}
