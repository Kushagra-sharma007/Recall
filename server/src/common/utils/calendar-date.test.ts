import { addDays } from './calendar-date';

describe('addDays', () => {
  it('adds days within a month', () => {
    expect(addDays('2026-12-23', 3)).toBe('2026-12-26');
  });

  it('moves into the next month and year', () => {
    expect(addDays('2026-12-27', 7)).toBe('2027-01-03');
  });

  it('goes back when the number of days is negative', () => {
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('throws for text that is not a date', () => {
    expect(() => addDays('not-a-date', 1)).toThrow(RangeError);
  });
});
