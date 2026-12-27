import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { BRAIN_DUMP_MAX_LENGTH, BRAIN_DUMP_RATE_LIMIT } from '../../common/constants/lessons';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { BrainDumpResult } from '../brain-dumps/brain-dump.types';

const PATH = '/api/lessons/lesson-1/brain-dump';
const BRAIN_DUMP = { text: 'it creates new content', dontRemember: false };

const RESULT: BrainDumpResult = {
  text: BRAIN_DUMP.text,
  covered: 1,
  total: 1,
  scorePercent: 100,
  isApproximate: false,
  checklist: [{ keyPoint: 'GenAI creates new content', covered: true, reviewDate: '2026-12-30' }],
  questionsCreated: 1,
};

function returnResult(): Promise<BrainDumpResult> {
  return Promise.resolve(RESULT);
}

describe('POST /api/lessons/:lessonId/brain-dump', () => {
  it('returns 200 with the result', async () => {
    const submitBrainDump = jest.fn(returnResult);
    const app = createTestApp({ brainDumpService: { submitBrainDump } });

    const response = await request(app)
      .post(PATH)
      .send({ ...BRAIN_DUMP, text: '  it creates new content\n' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(RESULT);
    expect(submitBrainDump).toHaveBeenCalledWith(TEST_USER_ID, 'lesson-1', BRAIN_DUMP);
  });

  it('accepts an empty text when nothing is remembered', async () => {
    const app = createTestApp({ brainDumpService: { submitBrainDump: returnResult } });

    const response = await request(app).post(PATH).send({ text: '', dontRemember: true });

    expect(response.status).toBe(200);
  });

  it.each([
    ['an empty text', { text: '  ', dontRemember: false }],
    ['a text that is too long', { ...BRAIN_DUMP, text: 'a'.repeat(BRAIN_DUMP_MAX_LENGTH + 1) }],
    ['a missing answer', { text: 'it creates new content' }],
  ])('returns 400 for %s', async (_case, body) => {
    const response = await request(createTestApp()).post(PATH).send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });

  it('returns 429 after too many tries in a minute', async () => {
    const app = createTestApp({ brainDumpService: { submitBrainDump: returnResult } });
    for (let count = 0; count < BRAIN_DUMP_RATE_LIMIT.MAX_REQUESTS; count++) {
      await request(app).post(PATH).send(BRAIN_DUMP);
    }

    const response = await request(app).post(PATH).send(BRAIN_DUMP);

    expect(response.status).toBe(429);
  });
});
