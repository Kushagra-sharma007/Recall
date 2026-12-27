import { GRADE } from '../../common/constants/grading';
import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { FixedIntervalStrategy } from './fixed-interval-strategy';

const strategy = new FixedIntervalStrategy();

describe('getIntervalDays', () => {
  it.each([
    [0, 1],
    [1, 3],
    [2, 7],
    [3, 15],
    [4, 30],
  ])('gives step %i an interval of %i days', (step, expectedDays) => {
    expect(strategy.getIntervalDays(step)).toBe(expectedDays);
  });

  it('brings a missed key point back in 1 day', () => {
    expect(strategy.getIntervalDays(FIRST_REVIEW_STEP.MISSED)).toBe(1);
  });

  it('brings a remembered key point back in 3 days', () => {
    expect(strategy.getIntervalDays(FIRST_REVIEW_STEP.REMEMBERED)).toBe(3);
  });

  it('throws for a step that is not on the ladder', () => {
    expect(() => strategy.getIntervalDays(5)).toThrow(RangeError);
  });
});

describe('getNextStep', () => {
  it('moves one step up after a CORRECT answer', () => {
    expect(strategy.getNextStep(1, GRADE.CORRECT)).toBe(2);
  });

  it('stays on the last step after a CORRECT answer there', () => {
    expect(strategy.getNextStep(4, GRADE.CORRECT)).toBe(4);
  });

  it('stays on the same step after a PARTIAL answer', () => {
    expect(strategy.getNextStep(2, GRADE.PARTIAL)).toBe(2);
  });

  it('goes back to the first step after a WRONG answer', () => {
    expect(strategy.getNextStep(3, GRADE.WRONG)).toBe(0);
  });
});
