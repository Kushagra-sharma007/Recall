import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { LoadError } from '@/components/common/load-error';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/lib/use-page-title';
import { cn } from '@/lib/utils';

import { ReviewSession } from '../components/review-session';
import { SessionSkeleton } from '../components/session-skeleton';
import { useTodaySession } from '../hooks/use-today-session';

export function SessionPage(): ReactElement {
  usePageTitle('Review session');
  const { data: session, error, isFetching, refetch } = useTodaySession();

  if (isFetching) {
    return <SessionSkeleton />;
  }
  if (session && !error && session.reviews.length > 0) {
    return <ReviewSession session={session} onReviewMore={() => void refetch()} />;
  }
  return (
    <main className="mx-auto grid max-w-3xl justify-items-center gap-6 px-6 py-24 text-center">
      {error ? (
        <LoadError message={error.message} onRetry={() => void refetch()} />
      ) : (
        <h1 className="text-2xl font-semibold">No questions are due right now</h1>
      )}
      <Link
        to={ROUTES.TODAY}
        className={cn(buttonVariants({ variant: 'secondary' }), 'h-11 rounded-full px-6')}
      >
        Back to Today
      </Link>
    </main>
  );
}
