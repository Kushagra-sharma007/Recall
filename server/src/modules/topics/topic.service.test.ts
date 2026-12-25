import { now } from 'mongoose';

import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { INPUT_TYPE, PLAN_DAY_STATUS, TOPIC_MODE } from '../../common/constants/topics';
import { NotFoundError, ValidationError } from '../../common/errors/http-errors';
import { PlanSizer } from '../../core/planning/plan-sizer';
import { FakeTopicAnalysisRepository } from '../../testing/fake-topic-analysis-repository';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import type { PlanDayRecord } from './plan-day.model';
import type { IPlanDayRepository } from './plan-day.repository';
import type { TopicRecord } from './topic.model';
import type { ITopicRepository, Topic } from './topic.repository';
import { TopicService } from './topic.service';
import type { CreatedTopic, CreateTopicRequest } from './topic.types';

const WHAT_IS_IT = { title: 'What is Generative AI', minutes: 15 };
const HOW_IT_WORKS = { title: 'How LLMs work', minutes: 20 };

class FakeTopicRepository implements ITopicRepository {
  readonly topics: Topic[] = [];

  create(data: Partial<TopicRecord>): Promise<Topic> {
    const createdAt = now();
    const topic = {
      id: `topic-${String(this.topics.length + 1)}`,
      userId: '',
      title: '',
      inputType: INPUT_TYPE.TOPIC,
      mode: TOPIC_MODE.PLAN,
      minutesPerDay: 0,
      createdAt,
      updatedAt: createdAt,
      ...data,
    };
    this.topics.push(topic);
    return Promise.resolve(topic);
  }
}

class FakePlanDayRepository implements IPlanDayRepository {
  readonly days: PlanDayRecord[] = [];

  createMany(days: PlanDayRecord[]): Promise<void> {
    this.days.push(...days);
    return Promise.resolve();
  }
}

interface TestSetup {
  readonly topicRepository: FakeTopicRepository;
  readonly planDayRepository: FakePlanDayRepository;
  readonly createTopic: (request?: Partial<CreateTopicRequest>) => Promise<CreatedTopic>;
}

/** Everything a learner has after analyzing "Generative AI" with 20 minutes a day. */
async function setUpAnalyzedTopic(ownerId?: string): Promise<TestSetup> {
  const userRepository = new FakeUserRepository();
  const analysisRepository = new FakeTopicAnalysisRepository();
  const topicRepository = new FakeTopicRepository();
  const planDayRepository = new FakePlanDayRepository();
  const user = await userRepository.create({
    settings: { ...DEFAULT_SETTINGS, dailyMinutes: 20, timeZone: 'Asia/Kolkata' },
  });
  const analysis = await analysisRepository.create({
    userId: ownerId ?? user.id,
    title: 'Generative AI',
    inputType: INPUT_TYPE.TOPIC,
    subtopics: [WHAT_IS_IT, HOW_IT_WORKS],
  });
  const topicService = new TopicService({
    userRepository,
    analysisRepository,
    topicRepository,
    planDayRepository,
    planSizer: new PlanSizer(),
    transactionRunner: { run: (work) => work() },
  });
  return {
    topicRepository,
    planDayRepository,
    createTopic: (request) =>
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

    expect(planDayRepository.days).toEqual([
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
