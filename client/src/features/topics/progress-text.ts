import { TOPIC_MODE } from '@/constants/topics';

import type { TopicSummary } from './types';

/** For example "Day 3 of 7". */
export function getProgressText({ mode, completedDays, totalDays }: TopicSummary): string {
  if (completedDays === totalDays) {
    return 'Completed';
  }
  return mode === TOPIC_MODE.PLAN ? `Day ${completedDays + 1} of ${totalDays}` : 'Not started yet';
}
