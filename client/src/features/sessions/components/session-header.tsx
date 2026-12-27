import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { MAX_WIDE_PROGRESS_GAPS } from '@/constants/questions';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

import { isAnswered } from '../review-answers';
import type { ReviewAnswers, SessionReview } from '../types';

interface SessionHeaderProps {
  reviews: readonly SessionReview[];
  answers: ReviewAnswers;
  /** Missing on the results, where no question is open. */
  currentIndex?: number;
  closeText: string;
  progressText: string;
}

export function SessionHeader({
  reviews,
  answers,
  currentIndex,
  closeText,
  progressText,
}: SessionHeaderProps): ReactElement {
  function getSegmentColor({ questionId }: SessionReview, index: number): string {
    if (index === currentIndex) {
      return 'bg-primary';
    }
    return isAnswered(answers[questionId]) ? 'bg-strong' : 'bg-border';
  }

  return (
    <header className="grid grid-cols-2 items-center gap-x-6 gap-y-4 px-6 py-6 text-sm md:px-10 lg:grid-cols-[1fr_minmax(0,40rem)_1fr]">
      <Link
        to={ROUTES.TODAY}
        className="flex w-fit items-center gap-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <X className="size-4" aria-hidden />
        {closeText}
      </Link>
      <div
        aria-hidden
        className={cn(
          'order-last col-span-2 flex lg:order-none lg:col-span-1',
          reviews.length > MAX_WIDE_PROGRESS_GAPS ? 'gap-0.5' : 'gap-1.5',
        )}
      >
        {reviews.map((review, index) => (
          <span
            key={review.questionId}
            className={cn('h-1.5 flex-1 rounded-full', getSegmentColor(review, index))}
          />
        ))}
      </div>
      <p className="text-right font-semibold">{progressText}</p>
    </header>
  );
}
