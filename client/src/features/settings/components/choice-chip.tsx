import type { ComponentProps, ReactElement } from 'react';

import { cn } from '@/lib/utils';

interface ChoiceChipProps extends ComponentProps<'button'> {
  isSelected: boolean;
}

export function ChoiceChip({ isSelected, className, ...props }: ChoiceChipProps): ReactElement {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={cn(
        'rounded-full px-3 py-2 text-sm whitespace-nowrap transition-colors sm:px-4',
        isSelected
          ? 'bg-primary-soft font-medium text-primary ring-1 ring-primary/30'
          : 'text-muted-foreground hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}
