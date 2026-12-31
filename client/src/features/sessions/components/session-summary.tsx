import type { ReactElement } from 'react';

import { GRADE } from '@/constants/questions';
import { cn } from '@/lib/utils';

import { type CheckedQuestion, countGrade } from '../checked-questions';
import { GRADE_LOOK } from '../grade-look';

export function SessionSummary({
  questions,
}: {
  questions: readonly CheckedQuestion[];
}): ReactElement {
  return (
    <section
      role="status"
      className="flex flex-col gap-6 rounded-3xl border bg-card p-6 md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">Session done</p>
        <h1 className="text-3xl font-semibold md:text-4xl">
          {countGrade(questions, GRADE.CORRECT)} of {questions.length} correct
        </h1>
        <p className="text-muted-foreground">
          Each question has a recommended review date. Keep it or pick another.
        </p>
      </div>
      <dl className="grid shrink-0 grid-cols-3 divide-x md:border-l">
        {Object.values(GRADE).map((grade) => (
          <div key={grade} className="flex flex-col-reverse px-4 first:pl-0 md:px-6 md:first:pl-6">
            <dt className="text-sm text-muted-foreground">{GRADE_LOOK[grade].text}</dt>
            <dd className={cn('font-heading text-3xl font-semibold', GRADE_LOOK[grade].color)}>
              {countGrade(questions, grade)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
