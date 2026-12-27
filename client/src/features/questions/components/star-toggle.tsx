import { Star } from 'lucide-react';
import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { useStarInList } from '../hooks/use-starred-questions';
import type { QuestionDetail } from '../types';

export function StarToggle({ question }: { question: QuestionDetail }): ReactElement {
  const { isStarred, error, toggleStar } = useStarInList(question);

  return (
    <div className="grid justify-items-center gap-1">
      <button
        type="button"
        aria-pressed={isStarred}
        aria-label={`Star “${question.text}”`}
        onClick={toggleStar}
        className={cn(
          'rounded-full p-2 transition-colors',
          isStarred ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <Star className={cn('size-5', isStarred && 'fill-current')} aria-hidden />
      </button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          Not saved
        </span>
      )}
    </div>
  );
}
