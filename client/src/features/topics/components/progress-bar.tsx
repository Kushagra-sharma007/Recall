import type { ReactElement } from 'react';

import type { TopicSummary } from '../types';

type ProgressBarProps = Pick<TopicSummary, 'completedDays' | 'totalDays'>;

export function ProgressBar({ completedDays, totalDays }: ProgressBarProps): ReactElement {
  return (
    <div
      role="progressbar"
      aria-label="Days completed"
      aria-valuemin={0}
      aria-valuenow={completedDays}
      aria-valuemax={totalDays}
      className="h-1.5 overflow-hidden rounded-full bg-secondary"
    >
      <div
        className="h-full rounded-full bg-foreground"
        style={{ width: `calc(100% * ${completedDays / totalDays})` }}
      />
    </div>
  );
}
