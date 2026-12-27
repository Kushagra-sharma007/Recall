import { GRADE } from '../../common/constants/grading';
import { FIRST_REVIEW_STEP } from '../../common/constants/scheduling';
import { FixedIntervalStrategy } from '../scheduling/fixed-interval-strategy';
import { MemoryCalculator, type StudiedQuestion } from './memory-calculator';

const memoryCalculator = new MemoryCalculator(new FixedIntervalStrategy());
const today = '2026-12-24';
const threeDaysAgo = '2026-12-21';
const THREE_DAY_STEP = 1;
const SEVEN_DAY_STEP = 2;

function createQuestion(overrides: Partial<StudiedQuestion> = {}): StudiedQuestion {
  return {
    reviewStep: THREE_DAY_STEP,
    lastStudyDate: today,
    lastGrade: GRADE.CORRECT,
    ...overrides,
  };
}

function getPercent(...questions: StudiedQuestion[]): number {
  return memoryCalculator.calculateTopicPercent(questions, today);
}

describe('MemoryCalculator on the day of the answer', () => {
  it.each([
    [GRADE.CORRECT, 100],
    [GRADE.PARTIAL, 50],
    [GRADE.WRONG, 0],
  ])('gives a %s answer %i percent', (lastGrade, percent) => {
    expect(getPercent(createQuestion({ lastGrade }))).toBe(percent);
  });

  it('gives a key point remembered in the brain dump 100 percent', () => {
    const question = createQuestion({
      reviewStep: FIRST_REVIEW_STEP.REMEMBERED,
      lastGrade: undefined,
    });

    expect(getPercent(question)).toBe(100);
  });

  it('gives a key point missed in the brain dump 0 percent', () => {
    const question = createQuestion({
      reviewStep: FIRST_REVIEW_STEP.MISSED,
      lastGrade: undefined,
    });

    expect(getPercent(question)).toBe(0);
  });
});

describe('MemoryCalculator over time', () => {
  it('falls a little every day without a review', () => {
    const percents = ['2026-12-24', '2026-12-23', '2026-12-22', '2026-12-21'].map((date) =>
      getPercent(createQuestion({ lastStudyDate: date })),
    );

    expect(percents).toEqual([100, 72, 51, 37]);
  });

  it('falls more slowly on a longer interval', () => {
    const question = createQuestion({ reviewStep: SEVEN_DAY_STEP, lastStudyDate: threeDaysAgo });

    expect(getPercent(question)).toBe(65);
  });

  it('starts a partial answer at half and lets it fall from there', () => {
    const question = createQuestion({ lastGrade: GRADE.PARTIAL, lastStudyDate: threeDaysAgo });

    expect(getPercent(question)).toBe(18);
  });

  it('never goes above 100 percent when the last study date is after today', () => {
    expect(getPercent(createQuestion({ lastStudyDate: '2026-12-25' }))).toBe(100);
  });
});

describe('MemoryCalculator for a topic', () => {
  it('takes the average of all its questions', () => {
    const percent = getPercent(
      createQuestion({ lastGrade: GRADE.CORRECT }),
      createQuestion({ lastGrade: GRADE.PARTIAL }),
      createQuestion({ lastGrade: GRADE.WRONG }),
    );

    expect(percent).toBe(50);
  });

  it('gives a topic without questions 0 percent', () => {
    expect(getPercent()).toBe(0);
  });
});
