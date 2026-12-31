import { TOPIC_MODE } from '@/constants/topics';

import type { TopicSummary } from './types';

/** For example "2 of 7 days done", the same as the percent of the progress bar. */
export function getProgressText({ mode, completedDays, totalDays }: TopicSummary): string {
  if (completedDays === totalDays) {
    return 'Completed';
  }
  return mode === TOPIC_MODE.PLAN
    ? `${completedDays} of ${totalDays} days done`
    : 'Not started yet';
}
