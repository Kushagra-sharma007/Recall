import { PLAN_DAY_STATUS } from '../../common/constants/topics';
import { getPlanDayStatus } from './plan-day-status';

const TODAY = '2026-12-27';
const { LOCKED, AVAILABLE, COMPLETED } = PLAN_DAY_STATUS;

describe('getPlanDayStatus', () => {
  it.each([
    ['stays locked until the day before it is completed', undefined, LOCKED],
    ['stays locked before its unlock date', '2026-12-28', LOCKED],
    ['is open on its unlock date', TODAY, AVAILABLE],
    ['stays open when the learner misses days', '2026-12-20', AVAILABLE],
  ])('a locked day %s', (_case, unlockDate, expectedStatus) => {
    expect(getPlanDayStatus({ status: LOCKED, unlockDate }, TODAY)).toBe(expectedStatus);
  });

  it('keeps a completed day completed', () => {
    expect(getPlanDayStatus({ status: COMPLETED, unlockDate: TODAY }, TODAY)).toBe(COMPLETED);
  });
});
