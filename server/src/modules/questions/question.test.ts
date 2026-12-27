import { GRADE } from '../../common/constants/grading';
import { buildMcq, buildShortAnswer } from '../../testing/build-question';
import { createReviewScheduler } from '../../testing/create-review-scheduler';
import type { NewQuestion } from './question.repository';
import { toQuestion } from './to-question';

const TODAY = '2026-12-27';
const CONTEXT = { today: TODAY, dailyMinutes: 20, plannedMinutes: new Map<string, number>() };

function createQuestion(question: NewQuestion) {
  return toQuestion({ ...question, id: 'question-1', createdAt: new Date() });
}

describe('Question', () => {
  it.each([
    [GRADE.CORRECT, 2, '2027-01-03'],
    [GRADE.PARTIAL, 1, '2026-12-30'],
    [GRADE.WRONG, 0, '2026-12-28'],
  ])('moves on the interval ladder after %s', (grade, reviewStep, nextReviewDate) => {
    const question = createQuestion(buildMcq({ reviewStep: 1 }));

    question.applyGrade(grade, createReviewScheduler(), CONTEXT);

    expect(question.getReviewState()).toEqual({
      reviewStep,
      nextReviewDate,
      lastGrade: grade,
      lastReviewDate: TODAY,
    });
  });

  it('keeps its step and its grade when the learner chooses another date', () => {
    const question = createQuestion(buildMcq({ reviewStep: 1 }));
    question.applyGrade(GRADE.CORRECT, createReviewScheduler(), CONTEXT);

    question.reschedule('2026-12-29');

    expect(question.getReviewState()).toEqual({
      reviewStep: 2,
      nextReviewDate: '2026-12-29',
      lastGrade: GRADE.CORRECT,
      lastReviewDate: TODAY,
    });
  });

  it.each([
    ['2026-12-26', true],
    [TODAY, true],
    ['2026-12-28', false],
  ])('with the review date %s is due today: %s', (nextReviewDate, isDue) => {
    expect(createQuestion(buildMcq({ nextReviewDate })).isDue(TODAY)).toBe(isDue);
  });

  it('gives the correct option of an MCQ and the model answer of a short answer', () => {
    expect(createQuestion(buildMcq()).getSolution()).toEqual({ correctOptionId: 'B' });
    expect(createQuestion(buildShortAnswer()).getSolution()).toEqual({
      modelAnswer: 'Training builds the model and inference uses it.',
    });
  });
});
