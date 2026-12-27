import { addDays, getCalendarDate, getDaysBetween } from './calendar-date';

describe('getCalendarDate', () => {
  it.each([
    ['Asia/Kolkata', '2026-12-26'],
    ['America/New_York', '2026-12-25'],
  ])('returns the day it is in %s', (timeZone, expectedDate) => {
    const moment = new Date('2026-12-25T20:00:00Z');

    expect(getCalendarDate(moment, timeZone)).toBe(expectedDate);
  });
});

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

  it.each(['not-a-date', '2026-1-5', '2026-13-01'])('throws for "%s"', (date) => {
    expect(() => addDays(date, 1)).toThrow(RangeError);
  });
});

describe('getDaysBetween', () => {
  it('returns 0 for the same date', () => {
    expect(getDaysBetween('2026-12-24', '2026-12-24')).toBe(0);
  });

  it('counts the days across a month and a year', () => {
    expect(getDaysBetween('2026-12-27', '2027-01-03')).toBe(7);
  });

  it('is negative when the second date is earlier', () => {
    expect(getDaysBetween('2026-12-24', '2026-12-20')).toBe(-4);
  });

  it('throws when one of the dates has another form', () => {
    expect(() => getDaysBetween('2026-12-24', '2027-1-5')).toThrow(RangeError);
  });
});
