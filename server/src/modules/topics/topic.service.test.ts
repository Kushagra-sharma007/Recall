import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { INPUT_TYPE, PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { NotFoundError, ValidationError } from '../../common/errors/http-errors';
import { PlanSizer } from '../../core/planning/plan-sizer';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeTopicAnalysisRepository } from '../../testing/fake-topic-analysis-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import type { PlanDayRecord } from './plan-day.model';
import { TopicService } from './topic.service';
import type { CreateTopicRequest } from './topic.types';

const WHAT_IS_IT = { title: 'What is Generative AI', minutes: 15 };
const HOW_IT_WORKS = { title: 'How LLMs work', minutes: 20 };

function createServiceWithFakes() {
  const fakes = {
    userRepository: new FakeUserRepository(),
    analysisRepository: new FakeTopicAnalysisRepository(),
    topicRepository: new FakeTopicRepository(),
    planDayRepository: new FakePlanDayRepository(),
  };
  const topicService = new TopicService({
    ...fakes,
    planSizer: new PlanSizer(),
    transactionRunner: { run: (work) => work() },
  });
  return { ...fakes, topicService };
}

/** Everything a learner has after analyzing "Generative AI" with 20 minutes a day. */
async function setUpAnalyzedTopic(ownerId?: string) {
  const { userRepository, analysisRepository, topicService, ...repositories } =
    createServiceWithFakes();
  const user = await userRepository.create({
    settings: { ...DEFAULT_SETTINGS, dailyMinutes: 20, timeZone: 'Asia/Kolkata' },
  });
  const analysis = await analysisRepository.create({
    userId: ownerId ?? user.id,
    title: 'Generative AI',
    inputType: INPUT_TYPE.TOPIC,
    subtopics: [WHAT_IS_IT, HOW_IT_WORKS],
  });
  return {
    ...repositories,
    createTopic: (request?: Partial<CreateTopicRequest>) =>
      topicService.createTopic(user.id, {
        analysisId: analysis.id,
        mode: TOPIC_MODE.PLAN,
        ...request,
      }),
  };
}

describe('TopicService.createTopic', () => {
  beforeEach(() => {
    // Already Dec 26 for a learner in India.
    jest.useFakeTimers({ now: new Date('2026-12-25T20:00:00Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('saves the topic with the daily study time of the learner', async () => {
    const { createTopic, topicRepository } = await setUpAnalyzedTopic();

    await expect(createTopic()).resolves.toEqual({ topicId: 'topic-1' });

    expect(topicRepository.topics).toMatchObject([
      { userId: '1', title: 'Generative AI', mode: TOPIC_MODE.PLAN, minutesPerDay: 20 },
    ]);
  });

  it('opens day 1 and locks the other days', async () => {
    const { createTopic, planDayRepository } = await setUpAnalyzedTopic();

    await createTopic();

    expect(planDayRepository.days).toMatchObject([
      {
        topicId: 'topic-1',
        dayNumber: 1,
        subtopics: [WHAT_IS_IT],
        estimatedMinutes: 15,
        status: PLAN_DAY_STATUS.AVAILABLE,
      },
      {
        topicId: 'topic-1',
        dayNumber: 2,
        subtopics: [HOW_IT_WORKS],
        estimatedMinutes: 20,
        status: PLAN_DAY_STATUS.LOCKED,
      },
    ]);
  });

  it('packs the days with the minutes per day the learner accepted', async () => {
    const { createTopic, topicRepository, planDayRepository } = await setUpAnalyzedTopic();

    await createTopic({ minutesPerDay: 35, targetDate: '2026-12-27' });

    expect(topicRepository.topics).toMatchObject([{ minutesPerDay: 35, targetDate: '2026-12-27' }]);
    expect(planDayRepository.days).toHaveLength(1);
  });

  it('puts the whole topic into one day for a single lesson', async () => {
    const { createTopic, planDayRepository } = await setUpAnalyzedTopic();

    await createTopic({ mode: TOPIC_MODE.SINGLE_LESSON });

    expect(planDayRepository.days).toMatchObject([
      { dayNumber: 1, subtopics: [WHAT_IS_IT, HOW_IT_WORKS], status: PLAN_DAY_STATUS.AVAILABLE },
    ]);
  });

  it('rejects a target date that is already today for the learner', async () => {
    const { createTopic, topicRepository } = await setUpAnalyzedTopic();

    await expect(createTopic({ targetDate: '2026-12-26' })).rejects.toBeInstanceOf(ValidationError);

    expect(topicRepository.topics).toEqual([]);
  });

  it('creates only one topic from an analysis', async () => {
    const { createTopic, topicRepository } = await setUpAnalyzedTopic();
    await createTopic();

    await expect(createTopic()).rejects.toBeInstanceOf(NotFoundError);

    expect(topicRepository.topics).toHaveLength(1);
  });

  it('does not use the analysis of another learner', async () => {
    const { createTopic } = await setUpAnalyzedTopic('another-user');

    await expect(createTopic()).rejects.toBeInstanceOf(NotFoundError);
  });
});

const LEARNER_ID = 'learner-1';
const OTHER_LEARNER_ID = 'learner-2';

/** Two topics of one learner: a plan with its first day completed, then a single lesson. */
async function setUpSavedTopics() {
  const { topicService, topicRepository, planDayRepository } = createServiceWithFakes();
  const { COMPLETED, AVAILABLE } = PLAN_DAY_STATUS;
  await topicRepository.create({
    userId: LEARNER_ID,
    title: 'Generative AI',
    targetDate: '2026-12-31',
  });
  await topicRepository.create({
    userId: LEARNER_ID,
    title: 'Binary search',
    mode: TOPIC_MODE.SINGLE_LESSON,
  });
  await planDayRepository.createMany([
    buildDay({ topicId: 'topic-1', dayNumber: 1, status: COMPLETED }),
    buildDay({ topicId: 'topic-1', dayNumber: 2, status: AVAILABLE }),
    buildDay({ topicId: 'topic-2', dayNumber: 1, status: AVAILABLE }),
  ]);
  return { topicService, planDayRepository };
}

function buildDay(day: Pick<PlanDayRecord, 'topicId' | 'dayNumber' | 'status'>): PlanDayRecord {
  return { ...day, subtopics: [WHAT_IS_IT], estimatedMinutes: 15 };
}

describe('TopicService.getTopics', () => {
  it('returns every topic of the learner with its own progress', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopics(LEARNER_ID)).resolves.toEqual([
      {
        topicId: 'topic-2',
        title: 'Binary search',
        mode: TOPIC_MODE.SINGLE_LESSON,
        completedDays: 0,
        totalDays: 1,
      },
      {
        topicId: 'topic-1',
        title: 'Generative AI',
        mode: TOPIC_MODE.PLAN,
        targetDate: '2026-12-31',
        completedDays: 1,
        totalDays: 2,
      },
    ]);
  });

  it('returns an empty list for a learner without topics', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopics(OTHER_LEARNER_ID)).resolves.toEqual([]);
  });
});

describe('TopicService.getTopic', () => {
  it('returns the topic with its days', async () => {
    const { topicService } = await setUpSavedTopics();

    const topic = await topicService.getTopic(LEARNER_ID, 'topic-1');

    expect(topic).toMatchObject({ title: 'Generative AI', completedDays: 1, totalDays: 2 });
    expect(topic.days).toEqual([
      { dayNumber: 1, status: PLAN_DAY_STATUS.COMPLETED, minutes: 15, subtopics: [WHAT_IS_IT] },
      { dayNumber: 2, status: PLAN_DAY_STATUS.AVAILABLE, minutes: 15, subtopics: [WHAT_IS_IT] },
    ]);
  });

  it('does not show the topic of another learner', async () => {
    const { topicService } = await setUpSavedTopics();

    await expect(topicService.getTopic(OTHER_LEARNER_ID, 'topic-1')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('TopicService.deleteTopic', () => {
  it('deletes the topic and its days, and nothing else', async () => {
    const { topicService, planDayRepository } = await setUpSavedTopics();

    await topicService.deleteTopic(LEARNER_ID, 'topic-1');

    await expect(topicService.getTopics(LEARNER_ID)).resolves.toMatchObject([
      { topicId: 'topic-2' },
    ]);
    expect(planDayRepository.days).toMatchObject([{ topicId: 'topic-2' }]);
  });

  it('does not delete the topic of another learner', async () => {
    const { topicService, planDayRepository } = await setUpSavedTopics();

    await expect(topicService.deleteTopic(OTHER_LEARNER_ID, 'topic-1')).rejects.toBeInstanceOf(
      NotFoundError,
    );

    expect(planDayRepository.days).toHaveLength(3);
  });
});
