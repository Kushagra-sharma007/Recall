import { QUESTION_TYPE } from '../../common/constants/questions';
import { getInvalidFields } from '../../testing/get-invalid-fields';
import { QuestionModel } from './question.model';

const validQuestion = {
  userId: 'learner-1',
  topicId: 'topic-1',
  lessonId: 'lesson-1',
  keyPointIndex: 0,
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'What does an LLM predict?',
  explanation: 'It writes one word after another.',
  modelAnswer: 'The next word',
  answerPoints: ['The next word'],
  reviewStep: 1,
  nextReviewDate: '2026-12-30',
};

describe('QuestionModel', () => {
  it('accepts a valid question', async () => {
    expect(await getInvalidFields(new QuestionModel(validQuestion))).toEqual([]);
  });

  it('saves no options with a short answer', () => {
    expect(new QuestionModel(validQuestion).toObject()).not.toHaveProperty('options');
  });

  it('allows one question for each key point of a lesson', () => {
    expect(QuestionModel.schema.indexes()).toContainEqual([
      { lessonId: 1, keyPointIndex: 1 },
      expect.objectContaining({ unique: true }),
    ]);
  });

  it.each([
    ['type', 'ESSAY'],
    ['nextReviewDate', 'tomorrow'],
    ['keyPointIndex', undefined],
  ])('rejects %s when it is %s', async (field, value) => {
    const question = new QuestionModel({ ...validQuestion, [field]: value });

    expect(await getInvalidFields(question)).toEqual([field]);
  });
});
