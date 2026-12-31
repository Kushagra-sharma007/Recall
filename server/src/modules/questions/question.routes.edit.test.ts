import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { QUESTION_TEXT_MAX_LENGTH, QUESTION_TYPE } from '../../common/constants/questions';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';

const QUESTION_PATH = '/api/questions/question-1';

const MCQ = {
  type: QUESTION_TYPE.MCQ,
  text: 'What does an LLM predict?',
  explanation: 'It writes one word after another.',
  options: [
    { optionId: 'A', text: 'The last word' },
    { optionId: 'B', text: 'The next word' },
    { optionId: 'C', text: 'The weather' },
    { optionId: 'D', text: 'The user' },
  ],
  correctOptionId: 'B',
};

const SHORT_ANSWER = {
  type: QUESTION_TYPE.SHORT_ANSWER,
  text: 'What is inference?',
  explanation: 'It happens after training.',
  modelAnswer: 'Using a trained model to answer.',
  answerPoints: ['Uses a trained model'],
};

function createFakeQuestionService() {
  return {
    changeReviewDate: jest.fn(),
    starQuestion: jest.fn(),
    unstarQuestion: jest.fn(),
    editQuestion: jest.fn(() => Promise.resolve()),
    deleteQuestion: jest.fn(() => Promise.resolve()),
  };
}

describe('PATCH /api/questions/:questionId', () => {
  it.each([[MCQ], [SHORT_ANSWER]])('returns 204 for a valid question %#', async (body) => {
    const questionService = createFakeQuestionService();

    const response = await request(createTestApp({ questionService }))
      .patch(QUESTION_PATH)
      .send(body);

    expect(response.status).toBe(204);
    expect(questionService.editQuestion).toHaveBeenCalledWith(TEST_USER_ID, 'question-1', body);
  });

  it.each([
    ['an empty question', { ...SHORT_ANSWER, text: '  ' }],
    ['a text that is too long', { ...MCQ, text: 'a'.repeat(QUESTION_TEXT_MAX_LENGTH + 1) }],
    ['no answer points', { ...SHORT_ANSWER, answerPoints: [] }],
    ['a missing option', { ...MCQ, options: MCQ.options.slice(1) }],
    ['two equal options', { ...MCQ, options: withFirstOption('the NEXT word') }],
    ['a correct option that does not exist', { ...MCQ, correctOptionId: 'E' }],
    ['the answer of the other type', { ...MCQ, type: QUESTION_TYPE.SHORT_ANSWER }],
  ])('returns 400 for %s', async (_case, body) => {
    const response = await request(createTestApp()).patch(QUESTION_PATH).send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });
});

describe('DELETE /api/questions/:questionId', () => {
  it('returns 204 after deleting the question', async () => {
    const questionService = createFakeQuestionService();

    const response = await request(createTestApp({ questionService })).delete(QUESTION_PATH);

    expect(response.status).toBe(204);
    expect(questionService.deleteQuestion).toHaveBeenCalledWith(TEST_USER_ID, 'question-1');
  });
});

describe('GET /api/questions/starred', () => {
  it('returns 200 with the starred questions of the learner', async () => {
    const getStarredQuestions = jest.fn(() => Promise.resolve([]));
    const questionListService = { getStarredQuestions, getTopicQuestions: jest.fn() };
    const app = createTestApp({ questionListService });

    const response = await request(app).get('/api/questions/starred');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(getStarredQuestions).toHaveBeenCalledWith(TEST_USER_ID);
  });
});

describe('GET /api/questions/topics/:topicId', () => {
  it('returns 200 with the questions of the topic', async () => {
    const getTopicQuestions = jest.fn(() => Promise.resolve([]));
    const questionListService = { getStarredQuestions: jest.fn(), getTopicQuestions };
    const app = createTestApp({ questionListService });

    const response = await request(app).get('/api/questions/topics/topic-1');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(getTopicQuestions).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1');
  });
});

function withFirstOption(text: string) {
  return [{ optionId: 'A', text }, ...MCQ.options.slice(1)];
}
