import { QUESTION_TYPE } from '../common/constants/questions';
import type { NewQuestion } from '../modules/questions/question.repository';

const SHARED_FIELDS = {
  userId: '1',
  topicId: 'topic-1',
  lessonId: 'lesson-1',
  keyPointIndex: 0,
  explanation: 'Because it predicts the next word.',
  reviewStep: 0,
  nextReviewDate: '2026-12-27',
};

/** An MCQ of the first user of FakeUserRepository, whose correct option is B. */
export function buildMcq(overrides: Partial<NewQuestion> = {}): NewQuestion {
  return {
    ...SHARED_FIELDS,
    type: QUESTION_TYPE.MCQ,
    text: 'What does an LLM predict?',
    options: [
      { optionId: 'A', text: 'The last word' },
      { optionId: 'B', text: 'The next word' },
      { optionId: 'C', text: 'The weather' },
      { optionId: 'D', text: 'The user' },
    ],
    correctOptionId: 'B',
    ...overrides,
  };
}

/** A short answer question of the first user of FakeUserRepository, with two answer points. */
export function buildShortAnswer(overrides: Partial<NewQuestion> = {}): NewQuestion {
  return {
    ...SHARED_FIELDS,
    type: QUESTION_TYPE.SHORT_ANSWER,
    text: 'How do training and inference differ?',
    modelAnswer: 'Training builds the model and inference uses it.',
    answerPoints: ['Training builds the model', 'Inference uses the model'],
    ...overrides,
  };
}
