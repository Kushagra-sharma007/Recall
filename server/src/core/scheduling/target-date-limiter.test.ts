import { TargetDateLimiter } from './target-date-limiter';

const limiter = new TargetDateLimiter();
const today = '2026-12-23';

describe('TargetDateLimiter', () => {
  it('keeps the date when the topic has no target date', () => {
    expect(limiter.limit({ reviewDate: '2027-01-07', today })).toBe('2027-01-07');
  });

  it('keeps a date before the target date', () => {
    const reviewDate = '2026-12-26';

    expect(limiter.limit({ reviewDate, today, targetDate: '2026-12-30' })).toBe(reviewDate);
  });

  it('keeps a date on the target date itself', () => {
    const reviewDate = '2026-12-30';

    expect(limiter.limit({ reviewDate, today, targetDate: '2026-12-30' })).toBe(reviewDate);
  });

  it('moves a later date to the day before the target date', () => {
    const reviewDate = '2027-01-07';

    expect(limiter.limit({ reviewDate, today, targetDate: '2026-12-30' })).toBe('2026-12-29');
  });

  it('never moves a date earlier than tomorrow', () => {
    const reviewDate = '2026-12-26';

    expect(limiter.limit({ reviewDate, today, targetDate: '2026-12-24' })).toBe('2026-12-24');
  });

  it.each(['2026-12-23', '2026-12-20'])(
    'keeps the date when no day is left before the target date %s',
    (targetDate) => {
      const reviewDate = '2026-12-30';

      expect(limiter.limit({ reviewDate, today, targetDate })).toBe(reviewDate);
    },
  );

  it.each([
    ['2026-12-23', false],
    ['2026-12-24', true],
    ['2026-12-30', true],
    ['2026-12-31', false],
  ])('checks whether a review is allowed on %s: %s', (reviewDate, isAllowed) => {
    expect(limiter.isAllowed({ reviewDate, today, targetDate: '2026-12-30' })).toBe(isAllowed);
  });
});
