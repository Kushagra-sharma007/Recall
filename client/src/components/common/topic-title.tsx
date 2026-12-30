import type { ReactElement } from 'react';

import { LONG_TITLE_LENGTH } from '@/constants/topics';
import { cn } from '@/lib/utils';

/** The title of a video or an article can be very long, and is smaller then. */
export function TopicTitle({ children }: { children: string }): ReactElement {
  const isLong = children.length > LONG_TITLE_LENGTH;

  return (
    <h1
      className={cn(
        'font-semibold wrap-anywhere',
        isLong ? 'text-2xl md:text-3xl' : 'text-4xl md:text-5xl',
      )}
    >
      {children}
    </h1>
  );
}
