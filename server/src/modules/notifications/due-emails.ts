import { EMAIL_WINDOW_MINUTES, LAST_EMAIL_RUN_TIME } from '../../common/constants/notifications';
import { MINUTES_PER_HOUR } from '../../common/constants/time';
import { getCalendarDate, isSunday } from '../../common/utils/calendar-date';
import type { User } from '../users/user.repository';

/** The reminder time has come, and the learner did not get a reminder or study today. */
export function isReminderDue(user: User, now: Date): boolean {
  const { settings, lastReminderSentAt, lastActiveDate } = user;
  const hasStudiedToday = lastActiveDate === getCalendarDate(now, settings.timeZone);
  return (
    settings.reminderEnabled &&
    !hasStudiedToday &&
    isEmailTime(user, now) &&
    !wasSentToday(user, now, lastReminderSentAt)
  );
}

/** The weekly report is sent on Sunday, at the reminder time of the learner. */
export function isWeeklyReportDue(user: User, now: Date): boolean {
  const { settings, lastWeeklyReportAt } = user;
  return (
    settings.weeklyReportEnabled &&
    isSunday(getCalendarDate(now, settings.timeZone)) &&
    isEmailTime(user, now) &&
    !wasSentToday(user, now, lastWeeklyReportAt)
  );
}

function isEmailTime({ settings }: User, now: Date): boolean {
  const { reminderTime, timeZone } = settings;
  const sendTime = reminderTime < LAST_EMAIL_RUN_TIME ? reminderTime : LAST_EMAIL_RUN_TIME;
  const minutesLate = toMinutes(getLocalTime(now, timeZone)) - toMinutes(sendTime);
  return minutesLate >= 0 && minutesLate < EMAIL_WINDOW_MINUTES;
}

function wasSentToday({ settings }: User, now: Date, sentAt?: Date | null): boolean {
  if (!sentAt) {
    return false;
  }
  const { timeZone } = settings;
  return getCalendarDate(sentAt, timeZone) >= getCalendarDate(now, timeZone);
}

/** The time as "HH:mm" in 24-hour form. */
function getLocalTime(moment: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(moment);
}

function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}
