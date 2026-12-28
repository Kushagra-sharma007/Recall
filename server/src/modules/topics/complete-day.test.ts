import { PLAN_DAY_STATUS, TOPIC_MODE, type TopicMode } from '../../common/constants/topics';
import { FakePlanDayRepository } from '../../testing/fake-plan-day-repository';
import { FakeTopicRepository } from '../../testing/fake-topic-repository';
import { completeDay } from './complete-day';

const { AVAILABLE, LOCKED, COMPLETED } = PLAN_DAY_STATUS;
const TODAY = '2026-12-27';

/** A topic whose first day is open with "lesson-1". */
async function setUpDays(mode: TopicMode) {
  const planDayRepository = new FakePlanDayRepository();
  const topic = await new FakeTopicRepository().create({ mode });
  const day = { topicId: topic.id, subtopics: [], estimatedMinutes: 15 };
  await planDayRepository.createMany([
    { ...day, dayNumber: 1, status: AVAILABLE, lessonId: 'lesson-1' },
    { ...day, dayNumber: 2, status: LOCKED },
    { ...day, dayNumber: 3, status: LOCKED },
  ]);
  return { planDayRepository, request: { topic, lessonId: 'lesson-1', today: TODAY } };
}

describe('completeDay', () => {
  it('completes the day and opens only the next one tomorrow', async () => {
    const { planDayRepository, request } = await setUpDays(TOPIC_MODE.PLAN);

    await completeDay(planDayRepository, { ...request, scorePercent: 80 });

    const [first, second, third] = planDayRepository.days;
    expect(first).toMatchObject({ status: COMPLETED, revisionDate: undefined });
    expect(second).toMatchObject({ status: LOCKED, unlockDate: '2026-12-28' });
    expect(third?.unlockDate).toBeUndefined();
  });

  it('adds a revision day after a low score, so the next day opens one day later', async () => {
    const { planDayRepository, request } = await setUpDays(TOPIC_MODE.PLAN);

    await completeDay(planDayRepository, { ...request, scorePercent: 20 });

    expect(planDayRepository.days).toMatchObject([
      { status: COMPLETED, revisionDate: '2026-12-28' },
      { unlockDate: '2026-12-29' },
      {},
    ]);
  });

  it('leaves out the revision day when the plan would end after the target date', async () => {
    const { planDayRepository, request } = await setUpDays(TOPIC_MODE.PLAN);
    const topic = { ...request.topic, targetDate: '2026-12-29' };

    await completeDay(planDayRepository, { ...request, topic, scorePercent: 20 });

    const [first, second] = planDayRepository.days;
    expect(first).toMatchObject({ status: COMPLETED, revisionDate: undefined });
    expect(second).toMatchObject({ status: LOCKED, unlockDate: '2026-12-28' });
  });

  it('never adds a revision day to a single lesson', async () => {
    const { planDayRepository, request } = await setUpDays(TOPIC_MODE.SINGLE_LESSON);

    await completeDay(planDayRepository, { ...request, scorePercent: 0 });

    expect(planDayRepository.days[0]).toMatchObject({ status: COMPLETED });
    expect(planDayRepository.days[0]?.revisionDate).toBeUndefined();
  });
});
