import { GRADE } from '../../common/constants/grading';
import { REVISIT_OPTION } from '../../common/constants/scheduling';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { NotFoundError, ValidationError } from '../../common/errors/http-errors';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import { buildMcq } from '../../testing/build-question';
import { createReviewScheduler } from '../../testing/create-review-scheduler';
import { FakeAttemptRepository } from '../../testing/fake-attempt-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeTransactionRunner } from '../../testing/fake-transaction-runner';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { QuestionService } from './question.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const OTHER_LEARNER_ID = '2';
const ANSWERED_ID = 'question-1';
const NOT_ANSWERED_ID = 'question-2';
const TODAY = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);
const RECOMMENDED_DATE = addDays(TODAY, 15);

/** A learner with a question that was answered today and one that was never answered. */
async function setUpQuestions({ targetDate }: { targetDate?: string } = {}) {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID, targetDate });
  await repositories.questionRepository.createMany([
    buildMcq({ reviewStep: 3, nextReviewDate: RECOMMENDED_DATE }),
    buildMcq({ nextReviewDate: TODAY }),
  ]);
  await repositories.attemptRepository.create({
    userId: LEARNER_ID,
    topicId: 'topic-1',
    questionId: ANSWERED_ID,
    grade: GRADE.CORRECT,
    matchPercent: 100,
    nextReviewDate: RECOMMENDED_DATE,
  });
  const questionService = new QuestionService({
    ...repositories,
    reviewScheduler: createReviewScheduler(),
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...repositories, questionService };
}

describe('QuestionService.changeReviewDate', () => {
  it.each([
    [{ option: REVISIT_OPTION.TOMORROW }, addDays(TODAY, 1)],
    [{ option: REVISIT_OPTION.THREE_DAYS }, addDays(TODAY, 3)],
    [{ option: REVISIT_OPTION.ONE_WEEK }, addDays(TODAY, 7)],
    [{ option: REVISIT_OPTION.CUSTOM_DATE, date: addDays(TODAY, 40) }, addDays(TODAY, 40)],
  ])('moves the question for %j', async (request, nextReviewDate) => {
    const { questionService, questionRepository, attemptRepository } = await setUpQuestions();

    await expect(
      questionService.changeReviewDate(LEARNER_ID, ANSWERED_ID, request),
    ).resolves.toEqual({ questionId: ANSWERED_ID, nextReviewDate });
    expect(questionRepository.questions[0]).toMatchObject({ reviewStep: 3, nextReviewDate });
    expect(attemptRepository.attempts).toMatchObject([{ chosenOption: request.option }]);
  });

  it('goes back to the recommended date after another choice', async () => {
    const { questionService } = await setUpQuestions();
    await questionService.changeReviewDate(LEARNER_ID, ANSWERED_ID, {
      option: REVISIT_OPTION.TOMORROW,
    });

    const { nextReviewDate } = await questionService.changeReviewDate(LEARNER_ID, ANSWERED_ID, {
      option: REVISIT_OPTION.RECOMMENDED,
    });

    expect(nextReviewDate).toBe(RECOMMENDED_DATE);
  });

  it('keeps "1 week" before the target date of the topic', async () => {
    const { questionService } = await setUpQuestions({ targetDate: addDays(TODAY, 5) });

    const { nextReviewDate } = await questionService.changeReviewDate(LEARNER_ID, ANSWERED_ID, {
      option: REVISIT_OPTION.ONE_WEEK,
    });

    expect(nextReviewDate).toBe(addDays(TODAY, 4));
  });

  it.each([
    ['today', TODAY],
    ['a day after the target date', addDays(TODAY, 6)],
  ])('refuses %s as a custom date', async (_case, date) => {
    const { questionService, questionRepository } = await setUpQuestions({
      targetDate: addDays(TODAY, 5),
    });
    const request = { option: REVISIT_OPTION.CUSTOM_DATE, date };

    await expect(
      questionService.changeReviewDate(LEARNER_ID, ANSWERED_ID, request),
    ).rejects.toThrow(ValidationError);
    expect(questionRepository.questions[0]?.nextReviewDate).toBe(RECOMMENDED_DATE);
  });

  it.each([
    ['of another learner', OTHER_LEARNER_ID, ANSWERED_ID],
    ['that was never answered', LEARNER_ID, NOT_ANSWERED_ID],
  ])('does not move a question %s', async (_case, userId, questionId) => {
    const { questionService } = await setUpQuestions();

    await expect(
      questionService.changeReviewDate(userId, questionId, { option: REVISIT_OPTION.TOMORROW }),
    ).rejects.toThrow(NotFoundError);
  });
});

describe('QuestionService stars', () => {
  it('stars a question and takes the star away again', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await questionService.starQuestion(LEARNER_ID, NOT_ANSWERED_ID);
    expect(questionRepository.questions[1]?.isStarred).toBe(true);

    await questionService.unstarQuestion(LEARNER_ID, NOT_ANSWERED_ID);
    expect(questionRepository.questions[1]?.isStarred).toBe(false);
  });

  it('does not star the question of another learner', async () => {
    const { questionService, questionRepository } = await setUpQuestions();

    await expect(questionService.starQuestion(OTHER_LEARNER_ID, ANSWERED_ID)).rejects.toThrow(
      NotFoundError,
    );
    expect(questionRepository.questions[0]?.isStarred).toBeUndefined();
  });
});
