import type { ReactElement } from 'react';

import { getMemoryLevel, MEMORY_LEVEL_LOOK } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

/** Shows with its colour how well the learner remembers a topic. */
export function TopicDot({ memoryPercent }: { memoryPercent: number }): ReactElement {
  const { background } = MEMORY_LEVEL_LOOK[getMemoryLevel(memoryPercent)];

  return (
    <span
      title={`Memory ${memoryPercent}%`}
      className={cn('size-2.5 shrink-0 rounded-full', background)}
    />
  );
}
