import { type CalendarDate, getCalendarDate } from '../../common/utils/calendar-date';
import type { IUserRepository, UserSettings } from './user.repository';

interface LearnerToday {
  readonly settings: UserSettings;
  readonly today: CalendarDate;
}

/** The settings of the learner, and the day it is now in their time zone. */
export async function getLearnerToday(
  userRepository: IUserRepository,
  userId: string,
): Promise<LearnerToday> {
  const { settings } = await userRepository.getById(userId);
  return { settings, today: getCalendarDate(new Date(), settings.timeZone) };
}
