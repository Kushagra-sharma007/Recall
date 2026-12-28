import type { ReactElement } from 'react';

import { getMemoryLevel, MEMORY_LEVEL_LOOK } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

interface MemoryBarProps {
  percent: number;
  /** Says for example "78% Strong" when it is left out. */
  label?: string;
}

/** How much of a topic the learner still remembers. */
export function MemoryBar({ percent, label }: MemoryBarProps): ReactElement {
  const { text, background, color } = MEMORY_LEVEL_LOOK[getMemoryLevel(percent)];

  return (
    <div className="flex items-center gap-4">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track" aria-hidden>
        <div className={cn('h-full rounded-full', background)} style={{ width: `${percent}%` }} />
      </div>
      <span className={cn('text-sm font-semibold', color)}>
        {label ?? `${percent}% ${text}`}
      </span>
    </div>
  );
}
