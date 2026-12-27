import type { ReactElement } from 'react';

import { getMemoryLevel } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

const DOT_COLOR = { STRONG: 'bg-strong', FADING: 'bg-fading', WEAK: 'bg-weak' } as const;

/** Shows with its colour how well the learner remembers a topic. */
export function TopicDot({ memoryPercent }: { memoryPercent: number }): ReactElement {
  return (
    <span
      title={`Memory ${memoryPercent}%`}
      className={cn('size-2.5 shrink-0 rounded-full', DOT_COLOR[getMemoryLevel(memoryPercent)])}
    />
  );
}
