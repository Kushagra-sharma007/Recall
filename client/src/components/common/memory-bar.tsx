import type { ReactElement } from 'react';

import { getMemoryLevel, MEMORY_LEVEL_LOOK } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

/** How much of a topic the learner still remembers, for example "78% Strong". */
export function MemoryBar({ percent }: { percent: number }): ReactElement {
  const { text, background, color } = MEMORY_LEVEL_LOOK[getMemoryLevel(percent)];

  return (
    <div className="flex items-center gap-4">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary" aria-hidden>
        <div className={cn('h-full rounded-full', background)} style={{ width: `${percent}%` }} />
      </div>
      <span className={cn('text-sm font-semibold', color)}>
        {percent}% {text}
      </span>
    </div>
  );
}
