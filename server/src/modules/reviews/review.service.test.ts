import { GRADE } from '../../common/constants/grading';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { NotFoundError } from '../../common/errors/http-errors';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import { buildMcq, buildShortAnswer } from '../../testing/build-question';
import { createReviewScheduler } from '../../testing/create-review-scheduler';
import { FakeActivityLogRepository } from '../../testing/fake-activity-log-repository';
import { FakeAttemptRepository } from '../../testing/fake-attempt-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeTransactionRunner } from '../../testing/fake-transaction-runner';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { McqEvaluator } from './mcq-evaluator';
import { ReviewService } from './review.service';
import { ShortAnswerEvaluator } from './short-answer-evaluator';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const MCQ_ID = 'question-1';
const SHORT_ANSWER_ID = 'question-2';
const TODAY = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);
const TOMORROW = addDays(TODAY, 1);

/** A learner with an MCQ and a short answer that are both due today. */
async function setUpReviews({ targetDate }: { targetDate?: string } = {}) {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    questionRepository: new FakeQuestionRepository(),
    attemptRepository: new FakeAttemptRepository(),
    activityLogRepository: new FakeActivityLogRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID, targetDate });
  await repositories.questionRepository.createMany([
    buildMcq({ nextReviewDate: TODAY }),
    buildShortAnswer({ nextReviewDate: TODAY }),
  ]);
  const generateJson = jest.fn(() =>
    Promise.resolve({ results: [{ answerNumber: 1, matchedPoints: [1] }] }),
  );
  const reviewService = new ReviewService({
    ...repositories,
    reviewScheduler: createReviewScheduler(),
    mcqEvaluator: new McqEvaluator(),
    shortAnswerEvaluator: new ShortAnswerEvaluator({ generateJson }),
    transactionRunner: new FakeTransactionRunner(),
  });
  return { ...repositories, reviewService };
}

const RIGHT_OPTION = { questionId: MCQ_ID, optionId: 'B', dontKnow: false };
const SHORT_ANSWER = { questionId: SHORT_ANSWER_ID, text: 'training builds it', dontKnow: false };

describe('ReviewService.answerMcq', () => {
  it('grades the option and gives the next review date', async () => {
    const { reviewService, questionRepository, attemptRepository } = await setUpReviews();
    const inThreeDays = addDays(TODAY, 3);

    await expect(reviewService.answerMcq(LEARNER_ID, RIGHT_OPTION)).resolves.toMatchObject({
      questionId: MCQ_ID,
      grade: GRADE.CORRECT,
      correctOptionId: 'B',
      recommendedDate: inThreeDays,
    });
    expect(questionRepository.questions[0]).toMatchObject({
      reviewStep: 1,
      nextReviewDate: inThreeDays,
      lastGrade: GRADE.CORRECT,
      lastReviewDate: TODAY,
    });
    expect(attemptRepository.attempts).toMatchObject([
      { userId: LEARNER_ID, topicId: 'topic-1', questionId: MCQ_ID, answer: 'B' },
    ]);
  });

  it('brings the question back tomorrow after "I don\'t know"', async () => {
    const { reviewService } = await setUpReviews();

    const result = await reviewService.answerMcq(LEARNER_ID, { ...RIGHT_OPTION, dontKnow: true });

    expect(result).toMatchObject({ grade: GRADE.WRONG, recommendedDate: TOMORROW });
  });

  it('counts only the first answer of a day', async () => {
    const { reviewService, attemptRepository } = await setUpReviews();

    await reviewService.answerMcq(LEARNER_ID, { ...RIGHT_OPTION, optionId: 'A' });
    const second = await reviewService.answerMcq(LEARNER_ID, RIGHT_OPTION);

    expect(second.recommendedDate).toBe(TOMORROW);
    expect(attemptRepository.attempts).toHaveLength(1);
  });

  it('counts every review of the day and starts the streak', async () => {
    const { reviewService, activityLogRepository, userRepository } = await setUpReviews();

    await reviewService.answerMcq(LEARNER_ID, RIGHT_OPTION);
    await reviewService.answerMcq(LEARNER_ID, RIGHT_OPTION);
    await reviewService.submitAnswers(LEARNER_ID, { answers: [SHORT_ANSWER] });

    expect(activityLogRepository.logs).toMatchObject([
      { userId: LEARNER_ID, date: TODAY, reviewsDone: 2, lessonsDone: 0 },
    ]);
    expect(userRepository.users[0]).toMatchObject({ streak: 1, lastActiveDate: TODAY });
  });

  it('plans no review after the target date of the topic', async () => {
    const { reviewService } = await setUpReviews({ targetDate: addDays(TODAY, 2) });

    const result = await reviewService.answerMcq(LEARNER_ID, RIGHT_OPTION);

    expect(result.recommendedDate).toBe(TOMORROW);
  });

  it.each([
    ['of another learner', '2', MCQ_ID],
    ['that is not an MCQ', LEARNER_ID, SHORT_ANSWER_ID],
  ])('does not find a question %s', async (_case, userId, questionId) => {
    const { reviewService, userRepository } = await setUpReviews();
    await userRepository.create({});

    await expect(reviewService.answerMcq(userId, { ...RIGHT_OPTION, questionId })).rejects.toThrow(
      NotFoundError,
    );
  });
});

describe('ReviewService.submitAnswers', () => {
  it('returns the grade, the missing points and the model answer', async () => {
    const { reviewService } = await setUpReviews();

    await expect(
      reviewService.submitAnswers(LEARNER_ID, { answers: [SHORT_ANSWER] }),
    ).resolves.toMatchObject({
      results: [
        {
          questionId: SHORT_ANSWER_ID,
          grade: GRADE.PARTIAL,
          matchPercent: 50,
          missingPoints: ['Inference uses the model'],
          modelAnswer: 'Training builds the model and inference uses it.',
          recommendedDate: TOMORROW,
        },
      ],
    });
  });

  it('leaves out a question that was deleted during the session', async () => {
    const { reviewService, attemptRepository } = await setUpReviews();
    const deleted = { ...SHORT_ANSWER, questionId: 'deleted' };

    const { results } = await reviewService.submitAnswers(LEARNER_ID, {
      answers: [deleted, SHORT_ANSWER],
    });

    expect(results.map((result) => result.questionId)).toEqual([SHORT_ANSWER_ID]);
    expect(attemptRepository.attempts).toHaveLength(1);
  });
});
