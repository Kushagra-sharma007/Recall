import type { ReactElement } from 'react';

import { getMemoryLevel } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

const LEVEL_LOOK = {
  STRONG: { text: 'Strong', bar: 'bg-strong', color: 'text-strong' },
  FADING: { text: 'Fading', bar: 'bg-fading', color: 'text-fading' },
  WEAK: { text: 'Weak', bar: 'bg-weak', color: 'text-weak' },
} as const;

/** How much of a topic the learner still remembers, for example "78% Strong". */
export function MemoryBar({ percent }: { percent: number }): ReactElement {
  const { text, bar, color } = LEVEL_LOOK[getMemoryLevel(percent)];

  return (
    <div className="flex items-center gap-4">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary" aria-hidden>
        <div className={cn('h-full rounded-full', bar)} style={{ width: `${percent}%` }} />
      </div>
      <span className={cn('text-sm font-semibold', color)}>
        {percent}% {text}
      </span>
    </div>
  );
}
