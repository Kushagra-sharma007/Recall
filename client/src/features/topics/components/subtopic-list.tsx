import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

/** What one day covers. Several parts get bullets, because a long one can need two lines. */
export function SubtopicList({ titles }: { titles: readonly string[] }): ReactElement {
  return (
    <ul className={cn('space-y-1', titles.length > 1 && 'list-disc pl-4 marker:text-primary')}>
      {titles.map((title) => (
        <li key={title}>{title}</li>
      ))}
    </ul>
  );
}
