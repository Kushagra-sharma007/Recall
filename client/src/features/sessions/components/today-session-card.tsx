import { Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { LESSON_MINUTES } from '@/constants/lessons';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

import { countText, getLessonPath, getSessionTitle } from '../session-text';
import type { TodaySession } from '../types';
import { SessionParts } from './session-parts';

export function TodaySessionCard({ session }: { session: TodaySession }): ReactElement {
  if (session.reviews.length === 0 && session.newLesson === undefined) {
    return <NothingToday />;
  }
  return (
    <section className="grid grid-cols-1 gap-7 rounded-2xl border bg-card p-6 md:p-8">
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">Today&apos;s session</p>
        <h2 className="text-2xl font-semibold wrap-anywhere md:text-3xl">
          {getSessionTitle(session)}
        </h2>
      </div>
      <SessionTime session={session} />
      <SessionParts session={session} />
      <StartSession session={session} />
    </section>
  );
}

function SessionTime({ session }: { session: TodaySession }): ReactElement {
  const { estimatedMinutes, dailyMinutes, newLesson } = session;
  const lessonMinutes = newLesson ? LESSON_MINUTES : 0;
  const reviewMinutes = estimatedMinutes - lessonMinutes;

  function getWidth(minutes: number): string {
    return `calc(100% * ${minutes / dailyMinutes})`;
  }

  return (
    <div className="grid gap-3">
      <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-track">
        <span className="rounded-full bg-primary" style={{ width: getWidth(reviewMinutes) }} />
        <span className="rounded-full bg-plan" style={{ width: getWidth(lessonMinutes) }} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-foreground/80">
        {reviewMinutes > 0 && (
          <p>
            <span className="font-semibold text-primary">{Math.ceil(reviewMinutes)} min</span>{' '}
            reviews
          </p>
        )}
        {newLesson && (
          <p>
            <span className="font-semibold text-plan">{lessonMinutes} min</span> lesson
          </p>
        )}
        <p className="ml-auto">
          <span className="font-semibold text-foreground">
            About {Math.ceil(estimatedMinutes)} min
          </span>{' '}
          · your daily limit is {dailyMinutes}
        </p>
      </div>
    </div>
  );
}

function StartSession({ session }: { session: TodaySession }): ReactElement {
  const { reviews, newLesson } = session;
  const isOnlyLesson = reviews.length === 0 && newLesson !== undefined;
  const note = getNote(session);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Link
        to={isOnlyLesson ? getLessonPath(newLesson) : ROUTES.SESSION}
        className={cn(buttonVariants(), 'h-12 rounded-full px-7 text-base font-semibold')}
      >
        <Play aria-hidden className="mr-1 fill-current" />
        {isOnlyLesson ? 'Start lesson' : 'Start session'}
      </Link>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

function getNote({ reviews, newLesson, remainingDue }: TodaySession): string | undefined {
  if (remainingDue > 0) {
    return `${countText(remainingDue, 'more question')} can wait for your next session.`;
  }
  return reviews.length > 0 && newLesson ? 'Reviews come first, then the lesson.' : undefined;
}

function NothingToday(): ReactElement {
  return (
    <section className="grid content-center justify-items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">Nothing to study right now</h2>
      <p className="text-muted-foreground">
        Your questions come back here on their day. You can also start something new.
      </p>
      <Link
        to={ROUTES.ADD_TOPIC}
        className={cn(buttonVariants({ size: 'lg' }), 'mt-3 rounded-full px-6')}
      >
        Add a topic
      </Link>
    </section>
  );
}
