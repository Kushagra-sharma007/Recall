import { scheduleNextDay } from './schedule-next-day';

describe('scheduleNextDay', () => {
  it.each([40, 100])('opens the next day tomorrow after a score of %i%%', (scorePercent) => {
    expect(scheduleNextDay(scorePercent, '2026-12-31')).toEqual({ unlockDate: '2027-01-01' });
  });

  it.each([0, 39])('puts a revision day first after a score of %i%%', (scorePercent) => {
    expect(scheduleNextDay(scorePercent, '2026-12-30')).toEqual({
      revisionDate: '2026-12-31',
      unlockDate: '2027-01-01',
    });
  });
});
