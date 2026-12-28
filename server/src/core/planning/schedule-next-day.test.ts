import { type CompletedDay, scheduleNextDay } from './schedule-next-day';

const LOW_SCORE: CompletedDay = { scorePercent: 0, today: '2026-12-28', daysLeft: 2 };
const OPENS_TOMORROW = { unlockDate: '2026-12-29' };
const REVISION_TOMORROW = { revisionDate: '2026-12-29', unlockDate: '2026-12-30' };

describe('scheduleNextDay', () => {
  it.each([40, 100])('opens the next day tomorrow after a score of %i%%', (scorePercent) => {
    expect(scheduleNextDay({ ...LOW_SCORE, scorePercent })).toEqual(OPENS_TOMORROW);
  });

  it.each([0, 39])('puts a revision day first after a score of %i%%', (scorePercent) => {
    expect(scheduleNextDay({ ...LOW_SCORE, scorePercent })).toEqual(REVISION_TOMORROW);
  });

  it('adds a revision day when the plan still ends on the target date', () => {
    const completedDay = { ...LOW_SCORE, targetDate: '2026-12-31' };

    expect(scheduleNextDay(completedDay)).toEqual(REVISION_TOMORROW);
  });

  it('adds no revision day when the plan would end after the target date', () => {
    const completedDay = { ...LOW_SCORE, targetDate: '2026-12-30' };

    expect(scheduleNextDay(completedDay)).toEqual(OPENS_TOMORROW);
  });

  it('adds no revision day on the target date itself', () => {
    const completedDay = { ...LOW_SCORE, daysLeft: 0, targetDate: '2026-12-28' };

    expect(scheduleNextDay(completedDay)).toEqual(OPENS_TOMORROW);
  });

  it('adds a revision day again after the target date has passed', () => {
    const completedDay = { ...LOW_SCORE, targetDate: '2026-12-27' };

    expect(scheduleNextDay(completedDay)).toEqual(REVISION_TOMORROW);
  });
});
