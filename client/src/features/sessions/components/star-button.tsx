import { Star } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { useStarReview } from '../hooks/use-star-review';
import type { SessionReview } from '../types';

export function StarButton({ review }: { review: SessionReview }): ReactElement {
  const { isStarred, error, toggleStar } = useStarReview(review);

  return (
    <div className="ml-auto flex shrink-0 items-center gap-3">
      {error && (
        <span role="alert" className="font-normal text-destructive">
          Not saved
        </span>
      )}
      <button
        type="button"
        aria-pressed={isStarred}
        onClick={toggleStar}
        className={cn(
          'flex items-center gap-2 rounded-full py-1 transition-colors',
          isStarred ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <Star className={cn('size-4', isStarred && 'fill-current')} aria-hidden />
        Star
      </button>
    </div>
  );
}
