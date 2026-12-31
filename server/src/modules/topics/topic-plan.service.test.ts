import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { PLAN_DAY_STATUS, TOPIC_MODE, type TopicMode } from '../../common/constants/topics';
import { ConflictError, NotFoundError, ValidationError } from '../../common/errors/http-errors';
import { buildMcq } from '../../testing/build-question';
import { createTopicServiceWithFakes } from '../../testing/create-topic-service';
import type { PlanDayRecord } from './plan-day.model';

const TODAY = '2026-12-26';
const LEARNER_ID = '1';
const TOPIC_ID = 'topic-1';
const { COMPLETED, AVAILABLE, LOCKED } = PLAN_DAY_STATUS;
const PARTS = ['Images', 'Containers', 'Volumes', 'Networks'].map((title) => ({
  title,
  minutes: 10,
}));

/** A topic of a learner who studies 20 minutes a day, with these days. */
async function setUpTopic(
  mode: TopicMode,
  days: Omit<PlanDayRecord, 'topicId' | 'estimatedMinutes'>[],
) {
  const { topicPlanService, ...fakes } = createTopicServiceWithFakes();
  await fakes.userRepository.create({ settings: { ...DEFAULT_SETTINGS, dailyMinutes: 20 } });
  await fakes.topicRepository.create({ userId: LEARNER_ID, mode, minutesPerDay: 10 });
  await fakes.planDayRepository.createMany(
    days.map((day) => ({ ...day, topicId: TOPIC_ID, estimatedMinutes: 10 })),
  );
  return { topicPlanService, ...fakes };
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(`${TODAY}T06:00:00Z`) });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('TopicPlanService.updateTopic with a target date', () => {
  it('saves the date and moves later reviews of the topic before it', async () => {
    const { topicPlanService, topicRepository, questionRepository } = await setUpTopic(
      TOPIC_MODE.PLAN,
      [],
    );
    await questionRepository.createMany([
      buildMcq({ nextReviewDate: '2027-01-10', reviewStep: 3 }),
      buildMcq({ nextReviewDate: '2026-12-28' }),
      buildMcq({ nextReviewDate: '2027-01-10', topicId: 'topic-2' }),
    ]);

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate: '2027-01-05' });

    expect(topicRepository.topics).toMatchObject([{ targetDate: '2027-01-05' }]);
    expect(questionRepository.questions).toMatchObject([
      { nextReviewDate: '2027-01-04', reviewStep: 3 },
      { nextReviewDate: '2026-12-28' },
      { nextReviewDate: '2027-01-10' },
    ]);
  });

  it('spreads the moved reviews when the day before the target date is full', async () => {
    const { topicPlanService, questionRepository } = await setUpTopic(TOPIC_MODE.PLAN, []);
    await questionRepository.createMany(
      Array.from({ length: 41 }, () => buildMcq({ nextReviewDate: '2027-01-10' })),
    );

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate: '2027-01-05' });

    const dates = questionRepository.questions.map((question) => question.nextReviewDate);
    expect(dates.filter((date) => date === '2027-01-04')).toHaveLength(40);
    expect(dates.at(-1)).toBe('2027-01-03');
  });

  it('removes the date and leaves the reviews alone', async () => {
    const { topicPlanService, topicRepository, questionRepository } = await setUpTopic(
      TOPIC_MODE.PLAN,
      [],
    );
    await topicRepository.saveTargetDate(TOPIC_ID, '2027-01-05');
    await questionRepository.createMany([buildMcq({ nextReviewDate: '2027-01-04' })]);

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate: null });

    expect(topicRepository.topics[0]?.targetDate).toBeUndefined();
    expect(questionRepository.questions).toMatchObject([{ nextReviewDate: '2027-01-04' }]);
  });

  it('rejects a date that is not after today', async () => {
    const { topicPlanService } = await setUpTopic(TOPIC_MODE.PLAN, []);

    await expect(
      topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate: TODAY }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('does not change the topic of another learner', async () => {
    const { topicPlanService, userRepository } = await setUpTopic(TOPIC_MODE.PLAN, []);
    const otherLearner = await userRepository.create({});

    await expect(
      topicPlanService.updateTopic(otherLearner.id, TOPIC_ID, { targetDate: '2027-01-05' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('TopicPlanService.updateTopic with minutes per day', () => {
  it('packs only the days that were not opened yet', async () => {
    const [images, containers, volumes, networks] = PARTS.map((part) => [part]);
    const { topicPlanService, topicRepository, planDayRepository } = await setUpTopic(
      TOPIC_MODE.PLAN,
      [
        { dayNumber: 1, status: COMPLETED, subtopics: images ?? [], lessonId: 'lesson-1' },
        { dayNumber: 2, status: LOCKED, unlockDate: '2026-12-27', subtopics: containers ?? [] },
        { dayNumber: 3, status: LOCKED, subtopics: volumes ?? [] },
        { dayNumber: 4, status: LOCKED, subtopics: networks ?? [] },
      ],
    );

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { minutesPerDay: 20 });

    expect(topicRepository.topics).toMatchObject([{ minutesPerDay: 20 }]);
    expect(planDayRepository.days).toMatchObject([
      { dayNumber: 1, status: COMPLETED },
      { dayNumber: 2, status: LOCKED, unlockDate: '2026-12-27', subtopics: PARTS.slice(1, 3) },
      { dayNumber: 3, status: LOCKED, subtopics: PARTS.slice(3) },
    ]);
  });

  it('refuses when no day is left', async () => {
    const { topicPlanService } = await setUpTopic(TOPIC_MODE.PLAN, [
      { dayNumber: 1, status: COMPLETED, subtopics: PARTS },
    ]);

    await expect(
      topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { minutesPerDay: 20 }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('TopicPlanService.makePlan', () => {
  it('replaces a lesson that was not finished with the days of a plan', async () => {
    const { topicPlanService, topicRepository, planDayRepository } = await setUpTopic(
      TOPIC_MODE.SINGLE_LESSON,
      [{ dayNumber: 1, status: AVAILABLE, subtopics: PARTS, lessonId: 'lesson-1' }],
    );

    await topicPlanService.makePlan(LEARNER_ID, TOPIC_ID);

    expect(topicRepository.topics).toMatchObject([{ mode: TOPIC_MODE.PLAN, minutesPerDay: 20 }]);
    expect(planDayRepository.days).toMatchObject([
      { dayNumber: 1, status: AVAILABLE, subtopics: PARTS.slice(0, 2) },
      { dayNumber: 2, status: LOCKED, subtopics: PARTS.slice(2) },
    ]);
    expect(planDayRepository.days[0]?.lessonId).toBeUndefined();
  });

  it('keeps a finished lesson as day 1', async () => {
    const { topicPlanService, planDayRepository } = await setUpTopic(TOPIC_MODE.SINGLE_LESSON, [
      { dayNumber: 1, status: COMPLETED, subtopics: PARTS, lessonId: 'lesson-1' },
    ]);

    await topicPlanService.makePlan(LEARNER_ID, TOPIC_ID);

    expect(planDayRepository.days).toMatchObject([
      { dayNumber: 1, status: COMPLETED, lessonId: 'lesson-1' },
      { dayNumber: 2, status: AVAILABLE },
      { dayNumber: 3, status: LOCKED },
    ]);
  });

  it('spreads parts that would fit into one day', async () => {
    const { topicPlanService, planDayRepository } = await setUpTopic(TOPIC_MODE.SINGLE_LESSON, [
      { dayNumber: 1, status: AVAILABLE, subtopics: PARTS.slice(0, 2) },
    ]);

    await topicPlanService.makePlan(LEARNER_ID, TOPIC_ID);

    expect(planDayRepository.days).toHaveLength(2);
  });

  it.each([
    ['a plan', TOPIC_MODE.PLAN, PARTS],
    ['a lesson with one part', TOPIC_MODE.SINGLE_LESSON, PARTS.slice(0, 1)],
  ])('refuses %s', async (_case, mode, subtopics) => {
    const { topicPlanService } = await setUpTopic(mode, [
      { dayNumber: 1, status: AVAILABLE, subtopics },
    ]);

    await expect(topicPlanService.makePlan(LEARNER_ID, TOPIC_ID)).rejects.toBeInstanceOf(
      ConflictError,
    );
  });
});
