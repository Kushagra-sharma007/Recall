import { GRADE } from '../../common/constants/grading';
import {
  calculateMatchPercent,
  gradeFromMatchPercent,
  gradeMcq,
  isExactAnswer,
} from './grading-rules';

describe('gradeMcq', () => {
  it('is CORRECT when the selected option is the correct one', () => {
    expect(gradeMcq('B', 'B')).toBe(GRADE.CORRECT);
  });

  it('is WRONG when another option is selected', () => {
    expect(gradeMcq('A', 'B')).toBe(GRADE.WRONG);
  });
});

describe('calculateMatchPercent', () => {
  it.each([
    [0, 3, 0],
    [1, 2, 50],
    [2, 3, 67],
    [3, 3, 100],
  ])('gives %i of %i points as %i percent', (matchedPoints, totalPoints, expectedPercent) => {
    expect(calculateMatchPercent(matchedPoints, totalPoints)).toBe(expectedPercent);
  });

  it.each([
    [0, 0],
    [4, 3],
    [-1, 3],
  ])('throws for %i of %i points', (matchedPoints, totalPoints) => {
    expect(() => calculateMatchPercent(matchedPoints, totalPoints)).toThrow(RangeError);
  });
});

describe('gradeFromMatchPercent', () => {
  it.each([
    [100, GRADE.CORRECT],
    [80, GRADE.CORRECT],
    [79, GRADE.PARTIAL],
    [40, GRADE.PARTIAL],
    [39, GRADE.WRONG],
    [0, GRADE.WRONG],
  ])('grades %i percent as %s', (matchPercent, expectedGrade) => {
    expect(gradeFromMatchPercent(matchPercent)).toBe(expectedGrade);
  });
});

describe('isExactAnswer', () => {
  const modelAnswer = 'Training builds the model.';

  it('ignores case, extra spaces and punctuation', () => {
    expect(isExactAnswer('  training   builds the MODEL!! ', modelAnswer)).toBe(true);
  });

  it('does not accept different words', () => {
    expect(isExactAnswer('Training uses the model', modelAnswer)).toBe(false);
  });

  it.each([
    ['C', 'C#'],
    ['5', '-5'],
    ['35', '3.5'],
    ['1030', '10:30'],
    ['a = b', 'a != b'],
  ])('does not accept "%s" for "%s"', (answer, otherModelAnswer) => {
    expect(isExactAnswer(answer, otherModelAnswer)).toBe(false);
  });

  it('ignores the full stop after a decimal number', () => {
    expect(isExactAnswer('3.5', '3.5.')).toBe(true);
  });
});
