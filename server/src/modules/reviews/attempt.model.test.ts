import { GRADE } from '../../common/constants/grading';
import { getInvalidFields } from '../../testing/get-invalid-fields';
import { AttemptModel } from './attempt.model';

const validAttempt = {
  userId: 'learner-1',
  topicId: 'topic-1',
  questionId: 'question-1',
  grade: GRADE.WRONG,
  matchPercent: 0,
  nextReviewDate: '2026-12-28',
};

describe('AttemptModel', () => {
  it('accepts an attempt without an answer, for "I don\'t know"', async () => {
    expect(await getInvalidFields(new AttemptModel(validAttempt))).toEqual([]);
  });

  it.each([
    ['grade', 'GOOD'],
    ['nextReviewDate', 'tomorrow'],
    ['chosenOption', 'NEVER'],
    ['questionId', undefined],
  ])('rejects %s when it is %s', async (field, value) => {
    const attempt = new AttemptModel({ ...validAttempt, [field]: value });

    expect(await getInvalidFields(attempt)).toEqual([field]);
  });
});
