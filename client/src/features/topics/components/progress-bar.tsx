import type { ReactElement } from 'react';

import type { TopicSummary } from '../types';

type ProgressBarProps = Pick<TopicSummary, 'completedDays' | 'totalDays'>;

/** How many days of a topic are completed, with the percent next to the bar. */
export function ProgressBar({ completedDays, totalDays }: ProgressBarProps): ReactElement {
  const percentText = (completedDays / totalDays).toLocaleString('en', { style: 'percent' });

  return (
    <div className="flex items-center gap-4">
      <div
        role="progressbar"
        aria-label="Days completed"
        aria-valuemin={0}
        aria-valuenow={completedDays}
        aria-valuemax={totalDays}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-track"
      >
        <div className="h-full rounded-full bg-foreground" style={{ width: percentText }} />
      </div>
      <span className="text-sm font-semibold text-foreground/80">{percentText}</span>
    </div>
  );
}
