import { LoadBalancer } from './load-balancer';
import { TargetDateLimiter } from './target-date-limiter';

const balancer = new LoadBalancer(new TargetDateLimiter());

const request = {
  today: '2026-12-23',
  reviewDate: '2026-12-26',
  questionMinutes: 1.5,
  dailyMinutes: 20,
};

describe('LoadBalancer', () => {
  it('keeps the date when nothing is planned on it', () => {
    expect(balancer.balance({ ...request, plannedMinutes: new Map() })).toBe('2026-12-26');
  });

  it('keeps the date when the question fills the day exactly', () => {
    const plannedMinutes = new Map([['2026-12-26', 18.5]]);

    expect(balancer.balance({ ...request, plannedMinutes })).toBe('2026-12-26');
  });

  it('moves the question to the day before when the date is full', () => {
    const plannedMinutes = new Map([['2026-12-26', 19]]);

    expect(balancer.balance({ ...request, plannedMinutes })).toBe('2026-12-25');
  });

  it('moves the question to the day after when the day before is full too', () => {
    const plannedMinutes = new Map([
      ['2026-12-25', 20],
      ['2026-12-26', 20],
    ]);

    expect(balancer.balance({ ...request, plannedMinutes })).toBe('2026-12-27');
  });

  it('looks further away when the closest days are full', () => {
    const plannedMinutes = new Map([
      ['2026-12-24', 20],
      ['2026-12-25', 20],
      ['2026-12-26', 20],
      ['2026-12-27', 20],
    ]);

    expect(balancer.balance({ ...request, plannedMinutes })).toBe('2026-12-28');
  });

  it('never moves a question to today', () => {
    const reviewDate = '2026-12-24';
    const plannedMinutes = new Map([[reviewDate, 20]]);

    expect(balancer.balance({ ...request, reviewDate, plannedMinutes })).toBe('2026-12-25');
  });

  it('never moves a question past the target date', () => {
    const targetDate = '2026-12-26';
    const plannedMinutes = new Map([
      ['2026-12-25', 20],
      ['2026-12-26', 20],
    ]);

    expect(balancer.balance({ ...request, targetDate, plannedMinutes })).toBe('2026-12-24');
  });

  it('keeps the date when every day up to the target date is full', () => {
    const targetDate = '2026-12-26';
    const plannedMinutes = new Map([
      ['2026-12-24', 20],
      ['2026-12-25', 20],
      ['2026-12-26', 20],
    ]);

    expect(balancer.balance({ ...request, targetDate, plannedMinutes })).toBe('2026-12-26');
  });

  it('keeps the date when no day within a week has room', () => {
    const reviewDate = '2026-12-24';
    const plannedMinutes = new Map([
      ['2026-12-24', 20],
      ['2026-12-25', 20],
      ['2026-12-26', 20],
      ['2026-12-27', 20],
      ['2026-12-28', 20],
      ['2026-12-29', 20],
      ['2026-12-30', 20],
      ['2026-12-31', 20],
    ]);

    expect(balancer.balance({ ...request, reviewDate, plannedMinutes })).toBe(reviewDate);
  });
});
