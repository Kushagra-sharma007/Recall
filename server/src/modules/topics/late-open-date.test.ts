import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { getLateOpenDate } from './late-open-date';

const TODAY = '2026-12-14';
const DAYS = [
  { status: PLAN_DAY_STATUS.COMPLETED },
  { status: PLAN_DAY_STATUS.LOCKED, unlockDate: '2026-12-16' },
];

describe('getLateOpenDate', () => {
  it('gives the date when the next day opens after the target date', () => {
    const topic = { targetDate: '2026-12-15' };

    expect(getLateOpenDate({ topic, days: DAYS, today: TODAY })).toBe('2026-12-16');
  });

  it.each([
    ['the next day opens on the target date', { targetDate: '2026-12-16' }],
    ['the target date has passed', { targetDate: '2026-12-13' }],
    ['there is no target date', {}],
  ])('gives nothing when %s', (_case, topic) => {
    expect(getLateOpenDate({ topic, days: DAYS, today: TODAY })).toBeUndefined();
  });

  it('gives nothing when every day is completed', () => {
    const days = [{ status: PLAN_DAY_STATUS.COMPLETED }];

    expect(
      getLateOpenDate({ topic: { targetDate: '2026-12-15' }, days, today: TODAY }),
    ).toBeUndefined();
  });
});
