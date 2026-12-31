import type { ComponentProps, ReactElement } from 'react';

import { cn } from '@/lib/utils';

/** A long list that scrolls inside its card. The scrollbar is visible only while it is used. */
export function ScrollList({ className, ...listProps }: ComponentProps<'ol'>): ReactElement {
  return (
    <ol
      className={cn(
        'relative scrollbar-thin overflow-y-auto scrollbar-thumb-transparent scrollbar-track-transparent hover:scrollbar-thumb-border focus-visible:scrollbar-thumb-border',
        className,
      )}
      {...listProps}
    />
  );
}
