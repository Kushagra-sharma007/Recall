import type { ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';
import { formatFullDate } from '@/lib/calendar-date';

import type { TopicSummary } from '../types';

type TopicBadgesProps = Pick<TopicSummary, 'mode' | 'targetDate'>;

export function TopicBadges({ mode, targetDate }: TopicBadgesProps): ReactElement {
  return (
    <div className="flex flex-wrap gap-2 text-sm font-medium">
      <span className="rounded-full border bg-secondary px-3 py-1 text-muted-foreground">
        {mode === TOPIC_MODE.PLAN ? 'Study plan' : 'Single lesson'}
      </span>
      {targetDate && (
        <span className="rounded-full border border-transparent bg-primary-soft px-3 py-1 text-primary">
          Need by {formatFullDate(targetDate)}
        </span>
      )}
    </div>
  );
}
