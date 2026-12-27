import { GRADE } from '../../common/constants/grading';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { NotFoundError } from '../../common/errors/http-errors';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import { MemoryCalculator } from '../../core/memory/memory-calculator';
import { FixedIntervalStrategy } from '../../core/scheduling/fixed-interval-strategy';
import { buildMcq, buildShortAnswer } from '../../testing/build-question';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { QuestionListService } from './question-list.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const TODAY = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);

/** A learner with the topics "Generative AI" and "Docker". */
async function setUpTopics() {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    questionRepository: new FakeQuestionRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID, title: 'Generative AI' });
  await repositories.topicRepository.create({ userId: LEARNER_ID, title: 'Docker' });
  const questionListService = new QuestionListService({
    ...repositories,
    memoryCalculator: new MemoryCalculator(new FixedIntervalStrategy()),
  });
  return { ...repositories, questionListService };
}

describe('QuestionListService.getStarredQuestions', () => {
  it('returns the starred questions of every topic, the next review first', async () => {
    const { questionListService, questionRepository } = await setUpTopics();
    await questionRepository.createMany([
      buildMcq({ isStarred: true, nextReviewDate: addDays(TODAY, 3) }),
      buildMcq({ nextReviewDate: TODAY }),
      buildMcq({ topicId: 'topic-2', isStarred: true, nextReviewDate: TODAY }),
    ]);

    await expect(questionListService.getStarredQuestions(LEARNER_ID)).resolves.toMatchObject([
      { questionId: 'question-3', topicTitle: 'Docker', isDue: true },
      { questionId: 'question-1', topicTitle: 'Generative AI', isDue: false },
    ]);
  });

  it('gives the solution and counts the memory from all questions of the topic', async () => {
    const { questionListService, questionRepository } = await setUpTopics();
    const reviewedToday = { reviewStep: 1, lastReviewDate: TODAY };
    const starredQuestion = buildShortAnswer({
      ...reviewedToday,
      lastGrade: GRADE.CORRECT,
      isStarred: true,
    });
    await questionRepository.createMany([
      starredQuestion,
      buildMcq({ ...reviewedToday, lastGrade: GRADE.WRONG }),
    ]);

    const [question] = await questionListService.getStarredQuestions(LEARNER_ID);

    expect(question).toMatchObject({
      modelAnswer: starredQuestion.modelAnswer,
      answerPoints: starredQuestion.answerPoints,
      lastGrade: GRADE.CORRECT,
      topicMemoryPercent: 50,
    });
  });
});

describe('QuestionListService.getTopicQuestions', () => {
  it('returns every question of the topic, the next review first', async () => {
    const { questionListService, questionRepository } = await setUpTopics();
    await questionRepository.createMany([
      buildMcq({ nextReviewDate: addDays(TODAY, 3) }),
      buildMcq({ topicId: 'topic-2', nextReviewDate: TODAY }),
      buildShortAnswer({ isStarred: true, nextReviewDate: TODAY }),
    ]);

    await expect(
      questionListService.getTopicQuestions(LEARNER_ID, 'topic-1'),
    ).resolves.toMatchObject([
      { questionId: 'question-3', isStarred: true, isDue: true },
      { questionId: 'question-1', isStarred: false, isDue: false },
    ]);
  });

  it('does not find the topic of another learner', async () => {
    const { questionListService } = await setUpTopics();

    await expect(questionListService.getTopicQuestions('2', 'topic-1')).rejects.toThrow(
      NotFoundError,
    );
  });
});
