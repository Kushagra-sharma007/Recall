import { addActiveDay } from '../../core/streak/streak-rules';
import type { IUserRepository } from '../users/user.repository';
import type { ActivityLogRecord } from './activity-log.model';
import type { IActivityLogRepository } from './activity-log.repository';
import { getSavedStreak } from './user-streak';

export interface RecordActivityDependencies {
  readonly userRepository: IUserRepository;
  readonly activityLogRepository: IActivityLogRepository;
}

/** Counts what the learner did today for the activity calendar and the streak. */
export async function recordActivity(
  { userRepository, activityLogRepository }: RecordActivityDependencies,
  activity: ActivityLogRecord,
): Promise<void> {
  const { userId, date } = activity;
  await activityLogRepository.addToDay(activity);
  const user = await userRepository.getById(userId);
  if (user.lastActiveDate !== date) {
    await userRepository.saveStreak(userId, addActiveDay(getSavedStreak(user), date));
  }
}
