import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { GRADE } from '@/constants/questions';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

import { getLessonName, getLessonPath } from '../session-text';
import type { Grade, ReviewAnswers, TodaySession } from '../types';

const GRADE_LOOK = [
  { grade: GRADE.CORRECT, text: 'Correct', color: 'text-strong' },
  { grade: GRADE.PARTIAL, text: 'Partial', color: 'text-fading' },
  { grade: GRADE.WRONG, text: 'Wrong', color: 'text-weak' },
] as const;

interface SessionSummaryProps {
  session: TodaySession;
  answers: ReviewAnswers;
  onReviewMore: () => void;
}

export function SessionSummary({
  session,
  answers,
  onReviewMore,
}: SessionSummaryProps): ReactElement {
  const grades = Object.values(answers).flatMap((answer) => answer?.result?.grade ?? []);
  const stillDue = session.reviews.length - grades.length + session.remainingDue;

  return (
    <main className="mx-auto grid max-w-2xl grid-cols-1 gap-8 px-6 pt-16 pb-16">
      <section role="status" className="grid gap-6 rounded-2xl border bg-card p-6 md:p-8">
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">Session done</p>
          <h1 className="text-3xl font-semibold md:text-4xl">
            {countGrade(grades, GRADE.CORRECT)} of {grades.length} correct
          </h1>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {GRADE_LOOK.map(({ grade, text, color }) => (
            <div key={grade} className="flex flex-col-reverse rounded-xl bg-secondary px-3 py-4">
              <dt className="text-sm text-muted-foreground">{text}</dt>
              <dd className={cn('font-heading text-2xl font-semibold', color)}>
                {countGrade(grades, grade)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground">
          Every question you answered has its next review date now. The ones you missed come back
          first.
        </p>
      </section>
      <SummaryActions session={session} onReviewMore={stillDue > 0 ? onReviewMore : undefined} />
    </main>
  );
}

function countGrade(grades: readonly Grade[], grade: Grade): number {
  return grades.filter((givenGrade) => givenGrade === grade).length;
}

interface SummaryActionsProps {
  session: TodaySession;
  /** Missing when nothing is due any more. */
  onReviewMore: (() => void) | undefined;
}

const ACTION_CLASS = 'h-11 rounded-full px-6 font-semibold';

function SummaryActions({
  session: { newLesson },
  onReviewMore,
}: SummaryActionsProps): ReactElement {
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
