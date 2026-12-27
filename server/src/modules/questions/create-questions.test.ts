import { QUESTION_TYPE } from '../../common/constants/questions';
import { createReviewScheduler } from '../../testing/create-review-scheduler';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import type { Lesson } from '../lessons/lesson.repository';
import { createQuestions, type ReviewLimits } from './create-questions';
import type { QuestionContent } from './question.types';

const TODAY = '2026-12-27';
const TOMORROW = '2026-12-28';

const LESSON: Lesson = {
  id: 'lesson-1',
  userId: 'learner-1',
  topicId: 'topic-1',
  title: 'What is Generative AI',
  overview: '',
  keyPoints: ['Remembered', 'Missed'],
  example: '',
  commonMistakes: [],
  sources: [],
};

/** Takes 1.5 minutes. */
const QUESTION: QuestionContent = {
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'How do training and inference differ?',
  modelAnswer: 'Training builds the model and inference uses it.',
  answerPoints: ['Training builds the model', 'Inference uses the model'],
  explanation: '',
};

async function createTwoQuestions(limits: Partial<ReviewLimits>, covered = [true, false]) {
  const questionRepository = new FakeQuestionRepository();
  await createQuestions(
    { questionRepository, reviewScheduler: createReviewScheduler() },
    {
      lesson: LESSON,
      questions: [QUESTION, QUESTION],
      checklist: covered.map((isCovered) => ({ keyPoint: '', covered: isCovered })),
      limits: { today: TODAY, dailyMinutes: 20, ...limits },
    },
  );
  return questionRepository.questions;
}

describe('createQuestions', () => {
  it('brings a remembered key point back in 3 days and a missed one tomorrow', async () => {
    const ids = { userId: 'learner-1', topicId: 'topic-1', lessonId: 'lesson-1' };

    await expect(createTwoQuestions({})).resolves.toMatchObject([
      { ...ids, ...QUESTION, keyPointIndex: 0, reviewStep: 1, nextReviewDate: '2026-12-30' },
      { ...ids, ...QUESTION, keyPointIndex: 1, reviewStep: 0, nextReviewDate: TOMORROW },
    ]);
  });

  it('plans no review after the target date', async () => {
    const [remembered] = await createTwoQuestions({ targetDate: '2026-12-29' });

    expect(remembered?.nextReviewDate).toBe(TOMORROW);
  });

  it('moves a question to the next day when tomorrow is full', async () => {
    const [first, second] = await createTwoQuestions({ dailyMinutes: 2 }, [false, false]);

    expect(first?.nextReviewDate).toBe(TOMORROW);
    expect(second?.nextReviewDate).toBe('2026-12-29');
  });
});
