import { PLAN_DAY_STATUS, type PlanDayStatus, TOPIC_MODE } from '../../common/constants/topics';
import { PlanSizer } from '../../core/planning/plan-sizer';
import { getMinutesPerDayNeeded } from './minutes-per-day-needed';

const TODAY = '2026-12-14';
const { COMPLETED, AVAILABLE, LOCKED } = PLAN_DAY_STATUS;
const TOPIC = { mode: TOPIC_MODE.PLAN, minutesPerDay: 20 };

function buildDays(...statuses: PlanDayStatus[]) {
  return statuses.map((status) => ({ status, subtopics: [{ title: 'Embeddings', minutes: 10 }] }));
}

describe('getMinutesPerDayNeeded', () => {
  it('gives the minutes when the days left do not fit before the target date', () => {
    const topic = { ...TOPIC, minutesPerDay: 10, targetDate: '2026-12-15' };
    const days = buildDays(COMPLETED, AVAILABLE, LOCKED, LOCKED, LOCKED);

    expect(getMinutesPerDayNeeded(new PlanSizer(), { topic, days, today: TODAY })).toBe(20);
  });

  it('counts from the date the next day opens', () => {
    const topic = { ...TOPIC, minutesPerDay: 10, targetDate: '2026-12-15' };
    const days = buildDays(LOCKED, LOCKED).map((day) => ({ ...day, unlockDate: '2026-12-15' }));

    expect(getMinutesPerDayNeeded(new PlanSizer(), { topic, days, today: TODAY })).toBe(20);
  });

  it.each([
    ['the plan ends on time', { ...TOPIC, targetDate: '2026-12-20' }],
    ['there is no target date', TOPIC],
    ['the target date has passed', { ...TOPIC, targetDate: '2026-12-10' }],
    [
      'the topic is one lesson',
      { mode: TOPIC_MODE.SINGLE_LESSON, minutesPerDay: 5, targetDate: '2026-12-14' },
    ],
  ])('gives nothing when %s', (_case, topic) => {
    const days = buildDays(AVAILABLE, LOCKED);

    expect(getMinutesPerDayNeeded(new PlanSizer(), { topic, days, today: TODAY })).toBeUndefined();
  });

  it('gives nothing when every day is completed', () => {
    const topic = { ...TOPIC, targetDate: '2026-12-15' };

    expect(
      getMinutesPerDayNeeded(new PlanSizer(), { topic, days: buildDays(COMPLETED), today: TODAY }),
    ).toBeUndefined();
  });
});
