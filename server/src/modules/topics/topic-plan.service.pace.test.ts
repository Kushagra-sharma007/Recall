import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { ConflictError, NotFoundError } from '../../common/errors/http-errors';
import { createTopicServiceWithFakes } from '../../testing/create-topic-service';
import type { PlanDayRecord } from './plan-day.model';

const TODAY = '2026-12-28';
const LEARNER_ID = '1';
const TOPIC_ID = 'topic-1';
const { COMPLETED, LOCKED } = PLAN_DAY_STATUS;

/** A learner who studies 20 minutes a day and finished day 1 of this plan today. */
async function setUpPlan(minutesPerDay: number, firstDay: Partial<PlanDayRecord> = {}) {
  const { topicPlanService, ...fakes } = createTopicServiceWithFakes();
  await fakes.userRepository.create({ settings: { ...DEFAULT_SETTINGS, dailyMinutes: 20 } });
  await fakes.topicRepository.create({ userId: LEARNER_ID, minutesPerDay });
  const day = { topicId: TOPIC_ID, estimatedMinutes: 40 };
  const parts = ['Images', 'Containers'].map((title) => ({ title, minutes: 20 }));
  await fakes.planDayRepository.createMany([
    { ...day, dayNumber: 1, status: COMPLETED, subtopics: [], lessonId: 'lesson-1', ...firstDay },
    { ...day, dayNumber: 2, status: LOCKED, subtopics: parts, unlockDate: '2026-12-29' },
    { ...day, dayNumber: 3, status: LOCKED, subtopics: parts },
  ]);
  return { topicPlanService, ...fakes };
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(`${TODAY}T06:00:00Z`) });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('TopicPlanService.updateTopic for a plan with a faster pace', () => {
  it.each([
    ['a new target date', '2027-01-20'],
    ['no target date', null],
  ])('goes back to the daily study time with %s', async (_case, targetDate) => {
    const { topicPlanService, topicRepository, planDayRepository } = await setUpPlan(40);

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate });

    expect(topicRepository.topics).toMatchObject([{ minutesPerDay: 20 }]);
    expect(planDayRepository.days.map((day) => day.dayNumber)).toEqual([1, 2, 3, 4, 5]);
  });

  it('keeps a slower pace', async () => {
    const { topicPlanService, topicRepository } = await setUpPlan(10);

    await topicPlanService.updateTopic(LEARNER_ID, TOPIC_ID, { targetDate: '2027-01-20' });

    expect(topicRepository.topics).toMatchObject([{ minutesPerDay: 10 }]);
  });
});

describe('TopicPlanService.openNextDay', () => {
  it('opens only the next day today', async () => {
    const { topicPlanService, planDayRepository } = await setUpPlan(40);

    await topicPlanService.openNextDay(LEARNER_ID, TOPIC_ID);

    const [, nextDay, dayAfter] = planDayRepository.days;
    expect(nextDay?.unlockDate).toBe(TODAY);
    expect(dayAfter?.unlockDate).toBeUndefined();
  });

  it.each([
    ['the day before it is not completed', { status: PLAN_DAY_STATUS.AVAILABLE }],
    ['a revision day comes first', { revisionDate: '2026-12-29' }],
  ])('refuses when %s', async (_case, firstDay) => {
    const { topicPlanService } = await setUpPlan(40, firstDay);

    await expect(topicPlanService.openNextDay(LEARNER_ID, TOPIC_ID)).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('does not open the plan of another learner', async () => {
    const { topicPlanService, userRepository } = await setUpPlan(40);
    const otherLearner = await userRepository.create({});

    await expect(topicPlanService.openNextDay(otherLearner.id, TOPIC_ID)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
