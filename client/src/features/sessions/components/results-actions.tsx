import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

import { getLessonName, getLessonPath } from '../session-text';
import type { SessionLesson } from '../types';

interface ResultsActionsProps {
  newLesson: SessionLesson | undefined;
  /** Missing when nothing is due any more. */
  onReviewMore: (() => void) | undefined;
}

const ACTION_CLASS = 'h-11 rounded-full px-6 font-semibold';

export function ResultsActions({ newLesson, onReviewMore }: ResultsActionsProps): ReactElement {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
      <Link
        to={ROUTES.TODAY}
        className={cn(
          buttonVariants({ variant: newLesson ? 'secondary' : 'default' }),
          ACTION_CLASS,
        )}
      >
        Back to Today
      </Link>
      {onReviewMore && (
        <Button variant="secondary" onClick={onReviewMore} className={ACTION_CLASS}>
          Review more today
        </Button>
      )}
      {newLesson && (
        <Link
          to={getLessonPath(newLesson)}
          className={cn(buttonVariants(), ACTION_CLASS, 'max-w-full')}
        >
          <span className="truncate">Start {getLessonName(newLesson)}</span>
        </Link>
      )}
    </div>
  );
}
