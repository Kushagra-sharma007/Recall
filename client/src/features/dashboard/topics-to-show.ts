import { DASHBOARD_TOPIC_COUNT } from '@/constants/dashboard';

import type { DashboardTopic } from './types';

/** The topics that need the learner today come first, then the newest ones. */
export function getTopicsToShow(topics: readonly DashboardTopic[]): DashboardTopic[] {
  return topics
    .toSorted((first, second) => Number(needsAttention(second)) - Number(needsAttention(first)))
    .slice(0, DASHBOARD_TOPIC_COUNT);
}

function needsAttention({ dueCount, minutesPerDayNeeded }: DashboardTopic): boolean {
  return dueCount > 0 || minutesPerDayNeeded !== undefined;
}
