import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { addDays, getCalendarDate } from '../../common/utils/calendar-date';
import { MemoryCalculator } from '../../core/memory/memory-calculator';
import { FixedIntervalStrategy } from '../../core/scheduling/fixed-interval-strategy';
import { SessionPlanner } from '../../core/session/session-planner';
import { buildMcq, buildShortAnswer } from '../../testing/build-question';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeQuestionRepository } from '../../testing/fake-question-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import { SessionService } from './session.service';

/** The first user FakeUserRepository creates. */
const LEARNER_ID = '1';
const TOPIC_ID = 'topic-1';
const TODAY = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);

/** A learner with 20 minutes a day and one topic. */
async function setUpLearner() {
  const repositories = {
    userRepository: new FakeUserRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
    questionRepository: new FakeQuestionRepository(),
  };
  await repositories.userRepository.create({});
  await repositories.topicRepository.create({ userId: LEARNER_ID, title: 'Generative AI' });
  const sessionService = new SessionService({
    ...repositories,
    memoryCalculator: new MemoryCalculator(new FixedIntervalStrategy()),
    sessionPlanner: new SessionPlanner(),
  });
  return { ...repositories, sessionService };
}

function buildOpenDay(topicId: string) {
  return {
    topicId,
    dayNumber: 1,
    subtopics: [{ title: 'What is Generative AI', minutes: 15 }],
    estimatedMinutes: 15,
    status: PLAN_DAY_STATUS.AVAILABLE,
  };
}

describe('SessionService', () => {
  it('returns the due questions with their topic but without the solution', async () => {
    const { sessionService, questionRepository } = await setUpLearner();
    const mcq = buildMcq({ nextReviewDate: TODAY });
    await questionRepository.createMany([
      mcq,
      buildShortAnswer({ nextReviewDate: addDays(TODAY, 1) }),
    ]);

    await expect(sessionService.getTodaySession(LEARNER_ID)).resolves.toEqual({
      dailyMinutes: 20,
      estimatedMinutes: 0.5,
      reviews: [
        {
          questionId: 'question-1',
          type: mcq.type,
          text: mcq.text,
          options: mcq.options,
          topicId: TOPIC_ID,
          topicTitle: 'Generative AI',
          topicMemoryPercent: 0,
          isStarred: false,
        },
      ],
      newLesson: undefined,
      remainingDue: 0,
    });
  });

  it('puts a starred question first when the rest is equal', async () => {
    const { sessionService, questionRepository } = await setUpLearner();
    await questionRepository.createMany([
      buildMcq({ nextReviewDate: TODAY }),
      buildMcq({ nextReviewDate: TODAY, isStarred: true }),
    ]);

    const { reviews } = await sessionService.getTodaySession(LEARNER_ID);

    expect(reviews).toMatchObject([
      { questionId: 'question-2', isStarred: true },
      { questionId: 'question-1', isStarred: false },
    ]);
  });

  it('adds the open lesson of the newest topic when there is room', async () => {
    const { sessionService, topicRepository, planDayRepository } = await setUpLearner();
    await topicRepository.create({ userId: LEARNER_ID, title: 'Docker' });
    await planDayRepository.createMany([buildOpenDay(TOPIC_ID), buildOpenDay('topic-2')]);

    await expect(sessionService.getTodaySession(LEARNER_ID)).resolves.toMatchObject({
      estimatedMinutes: 8,
      reviews: [],
      newLesson: {
        topicId: 'topic-2',
        topicTitle: 'Docker',
        mode: TOPIC_MODE.PLAN,
        dayNumber: 1,
        subtopicTitles: ['What is Generative AI'],
      },
    });
  });

  it('leaves the lesson out when the reviews need the time', async () => {
    const { sessionService, planDayRepository, questionRepository } = await setUpLearner();
    await planDayRepository.createMany([buildOpenDay(TOPIC_ID)]);
    await questionRepository.createMany(
      Array.from({ length: 15 }, () => buildShortAnswer({ nextReviewDate: TODAY })),
    );

    const session = await sessionService.getTodaySession(LEARNER_ID);

    expect(session.reviews).toHaveLength(13);
    expect(session.remainingDue).toBe(2);
    expect(session.newLesson).toBeUndefined();
  });

  it('does not offer a day that is still locked', async () => {
    const { sessionService, planDayRepository } = await setUpLearner();
    const lockedDay = {
      ...buildOpenDay(TOPIC_ID),
      status: PLAN_DAY_STATUS.LOCKED,
      unlockDate: addDays(TODAY, 1),
    };
    await planDayRepository.createMany([lockedDay]);

    const session = await sessionService.getTodaySession(LEARNER_ID);

    expect(session.newLesson).toBeUndefined();
  });
});
