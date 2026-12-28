import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { FakeUserRepository } from '../../testing/fake-user-repository';
import type { User } from '../users/user.repository';
import { isReminderDue, isWeeklyReportDue } from './due-emails';

/** 9:00 in India on Sunday, Dec 27. */
const SUNDAY_9_AM = new Date('2026-12-27T03:30:00Z');

function buildUser(
  { reminderTime = '09:00' }: { reminderTime?: string } = {},
  changes: Partial<User> = {},
): Promise<User> {
  return new FakeUserRepository().create({
    settings: {
      ...DEFAULT_SETTINGS,
      reminderEnabled: true,
      weeklyReportEnabled: true,
      reminderTime,
    },
    ...changes,
  });
}

describe('isReminderDue', () => {
  it.each([
    ['at the reminder time', '09:00', true],
    ['before the reminder time', '09:15', false],
    ['a little later', '08:50', true],
    ['much later', '06:45', false],
  ])('%s', async (_case, reminderTime, isDue) => {
    expect(isReminderDue(await buildUser({ reminderTime }), SUNDAY_9_AM)).toBe(isDue);
  });

  it('sends a reminder for 11:55 PM with the last run of the day', async () => {
    const user = await buildUser({ reminderTime: '23:55' });

    expect(isReminderDue(user, new Date('2026-12-27T18:15:00Z'))).toBe(true);
  });

  it.each([
    ['a reminder was sent today', { lastReminderSentAt: new Date('2026-12-27T03:15:00Z') }, false],
    ['it was sent yesterday', { lastReminderSentAt: new Date('2026-12-26T03:30:00Z') }, true],
    ['the learner studied today', { lastActiveDate: '2026-12-27' }, false],
    ['the learner studied yesterday', { lastActiveDate: '2026-12-26' }, true],
  ])('when %s', async (_case, changes, isDue) => {
    expect(isReminderDue(await buildUser({}, changes), SUNDAY_9_AM)).toBe(isDue);
  });

  it('is never due when the reminder is off', async () => {
    const user = await buildUser();
    user.settings.reminderEnabled = false;

    expect(isReminderDue(user, SUNDAY_9_AM)).toBe(false);
  });
});

describe('isWeeklyReportDue', () => {
  it('is due on Sunday, also when the learner studied today', async () => {
    const user = await buildUser({}, { lastActiveDate: '2026-12-27' });

    expect(isWeeklyReportDue(user, SUNDAY_9_AM)).toBe(true);
  });

  it('is not due on another day', async () => {
    expect(isWeeklyReportDue(await buildUser(), new Date('2026-12-28T03:30:00Z'))).toBe(false);
  });

  it('is sent once on a Sunday', async () => {
    const sentAt = new Date('2026-12-27T03:15:00Z');
    const user = { ...(await buildUser()), lastWeeklyReportAt: sentAt };

    expect(isWeeklyReportDue(user, SUNDAY_9_AM)).toBe(false);
  });
});
