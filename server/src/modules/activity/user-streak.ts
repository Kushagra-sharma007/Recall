import type { Streak } from '../../core/streak/streak-rules';
import type { User } from '../users/user.repository';

/** The streak as it was after the last day the learner studied. */
export function getSavedStreak({
  streak,
  lastActiveDate,
}: Pick<User, 'streak' | 'lastActiveDate'>): Streak {
  return { days: streak ?? 0, lastActiveDate: lastActiveDate ?? undefined };
}
