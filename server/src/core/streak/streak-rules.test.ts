import { addActiveDay, getCurrentStreakDays } from './streak-rules';

const today = '2026-12-24';
const yesterday = '2026-12-23';
const twoDaysAgo = '2026-12-22';

describe('addActiveDay', () => {
  it('starts the streak at 1 on the first active day', () => {
    expect(addActiveDay({ days: 0 }, today)).toEqual({ days: 1, lastActiveDate: today });
  });

  it('adds a day when the learner was active yesterday', () => {
    const streak = { days: 4, lastActiveDate: yesterday };

    expect(addActiveDay(streak, today)).toEqual({ days: 5, lastActiveDate: today });
  });

  it('counts a day only once', () => {
    const streak = { days: 5, lastActiveDate: today };

    expect(addActiveDay(streak, today)).toEqual(streak);
  });

  it('starts again at 1 when a day was missed', () => {
    const streak = { days: 5, lastActiveDate: twoDaysAgo };

    expect(addActiveDay(streak, today)).toEqual({ days: 1, lastActiveDate: today });
  });

  it('keeps the streak when a new time zone puts today before the last active day', () => {
    const streak = { days: 5, lastActiveDate: '2026-12-25' };

    expect(addActiveDay(streak, today)).toEqual(streak);
  });
});

describe('getCurrentStreakDays', () => {
  it('is 0 before the first active day', () => {
    expect(getCurrentStreakDays({ days: 0 }, today)).toBe(0);
  });

  it('includes today when the learner was already active today', () => {
    expect(getCurrentStreakDays({ days: 5, lastActiveDate: today }, today)).toBe(5);
  });

  it('keeps the streak of yesterday, because today is not over yet', () => {
    expect(getCurrentStreakDays({ days: 5, lastActiveDate: yesterday }, today)).toBe(5);
  });

  it('is 0 when a day was missed', () => {
    expect(getCurrentStreakDays({ days: 5, lastActiveDate: twoDaysAgo }, today)).toBe(0);
  });
});
