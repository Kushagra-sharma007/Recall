import { TOPIC_MODE } from '../../common/constants/topics';
import { PlanSizer, type Subtopic } from './plan-sizer';

const planSizer = new PlanSizer();
const startDate = '2026-12-12';

function createSubtopics(minutesList: readonly number[]): Subtopic[] {
  return minutesList.map((minutes, index) => ({ title: `Subtopic ${index + 1}`, minutes }));
}

function getMinutesOfDays(minutesList: readonly number[], minutesPerDay: number): number[][] {
  const { days } = planSizer.size({
    subtopics: createSubtopics(minutesList),
    minutesPerDay,
    startDate,
  });
  return days.map((day) => day.subtopics.map((subtopic) => subtopic.minutes));
}

describe('PlanSizer mode', () => {
  it('suggests a single lesson when the total fits in one day exactly', () => {
    const subtopics = createSubtopics([10, 10]);

    expect(planSizer.size({ subtopics, minutesPerDay: 20, startDate })).toMatchObject({
      mode: TOPIC_MODE.SINGLE_LESSON,
      totalMinutes: 20,
      endDate: startDate,
    });
  });

  it('suggests a plan when the total is more than one day', () => {
    const subtopics = createSubtopics([10, 11]);

    expect(planSizer.size({ subtopics, minutesPerDay: 20, startDate }).mode).toBe(TOPIC_MODE.PLAN);
  });

  it('throws when there are no subtopics', () => {
    expect(() => planSizer.size({ subtopics: [], minutesPerDay: 20, startDate })).toThrow(
      RangeError,
    );
  });
});

describe('PlanSizer days', () => {
  it('packs the subtopics in order without passing the minutes per day', () => {
    expect(getMinutesOfDays([10, 10, 5, 15, 10], 20)).toEqual([[10, 10], [5, 15], [10]]);
  });

  it('does not reorder subtopics to fill a day', () => {
    expect(getMinutesOfDays([15, 20, 5], 20)).toEqual([[15], [20], [5]]);
  });

  it('gives a subtopic longer than the minutes per day its own day', () => {
    expect(getMinutesOfDays([10, 25, 10], 20)).toEqual([[10], [25], [10]]);
  });

  it('numbers the days from 1 and adds up their minutes', () => {
    const subtopics = createSubtopics([10, 5, 20]);
    const { days } = planSizer.size({ subtopics, minutesPerDay: 20, startDate });

    expect(days.map(({ dayNumber, minutes }) => ({ dayNumber, minutes }))).toEqual([
      { dayNumber: 1, minutes: 15 },
      { dayNumber: 2, minutes: 20 },
    ]);
  });
});

describe('PlanSizer target date', () => {
  const generativeAi = createSubtopics([15, 20, 20, 20, 20, 20, 20, 20, 20, 20, 25, 20]);
  const request = { subtopics: generativeAi, minutesPerDay: 20, startDate };

  it('counts the start date as day 1 of the plan', () => {
    const plan = planSizer.size(request);

    expect(plan.days).toHaveLength(12);
    expect(plan.endDate).toBe('2026-12-23');
  });

  it('suggests nothing without a target date', () => {
    expect(planSizer.size(request).minutesPerDayNeeded).toBeUndefined();
  });

  it('suggests nothing when the plan ends on the target date', () => {
    const plan = planSizer.size({ ...request, targetDate: '2026-12-23' });

    expect(plan.minutesPerDayNeeded).toBeUndefined();
  });

  it('suggests the total divided by the days left when the subtopics fit that way', () => {
    const subtopics = createSubtopics([15, 15, 15, 15]);
    const plan = planSizer.size({
      subtopics,
      minutesPerDay: 15,
      startDate,
      targetDate: '2026-12-13',
    });

    expect(plan.minutesPerDayNeeded).toBe(30);
  });

  it('suggests minutes that really finish on time when subtopics cannot be split', () => {
    const targetDate = '2026-12-20';
    const { minutesPerDayNeeded = 0 } = planSizer.size({ ...request, targetDate });
    const newPlan = planSizer.size({ ...request, minutesPerDay: minutesPerDayNeeded });

    expect(minutesPerDayNeeded).toBe(40);
    expect(newPlan.endDate <= targetDate).toBe(true);
  });

  it('suggests nothing when the target date has already passed', () => {
    const plan = planSizer.size({ ...request, targetDate: '2026-12-11' });

    expect(plan.minutesPerDayNeeded).toBeUndefined();
  });
});
