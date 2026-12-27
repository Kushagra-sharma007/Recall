import type { ReactElement } from 'react';

import { QUESTION_TYPE } from '@/constants/questions';
import { formatUpcomingDay } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import { type CheckedQuestion, getGivenAnswer, getRightAnswer } from '../checked-questions';
import { GRADE_LOOK } from '../grade-look';
import type { Grade } from '../types';
import { TopicDot } from './topic-dot';

export function ResultCard({ question }: { question: CheckedQuestion }): ReactElement {
  const { review, result } = question;
  const rightAnswerTitle = review.type === QUESTION_TYPE.MCQ ? 'Correct answer' : 'Model answer';

  return (
    <article className="grid grid-cols-1 gap-6 rounded-3xl border bg-card p-6 md:p-8">
      <header className="grid grid-cols-1 gap-4">
        <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
          <TopicDot memoryPercent={review.topicMemoryPercent} />
          <span className="min-w-0 flex-1 truncate">{review.topicTitle}</span>
          <GradeBadge grade={result.grade} />
        </div>
        <h2 className="text-xl font-semibold wrap-anywhere">{review.text}</h2>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <AnswerBox title="Your answer" text={getGivenAnswer(question)} />
        <AnswerBox title={rightAnswerTitle} text={getRightAnswer(question)} />
      </div>
      {result.missingPoints.length > 0 && <MissingPoints {...result} />}
      {result.isApproximate && (
        <p className="text-sm text-muted-foreground">
          This result is approximate. The AI was not available, so only your words were compared.
        </p>
      )}
      <p className="border-t pt-5 text-sm">
        <span className="font-semibold">Review again</span>{' '}
        <span className="text-muted-foreground">{formatUpcomingDay(result.recommendedDate)}</span>
      </p>
    </article>
  );
}

function GradeBadge({ grade }: { grade: Grade }): ReactElement {
  const { text, Icon, badge } = GRADE_LOOK[grade];
  return (
    <span className={cn('flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5', badge)}>
      <Icon className="size-4" aria-hidden />
      {text}
    </span>
  );
}

function AnswerBox({ title, text }: { title: string; text: string }): ReactElement {
  return (
    <section className="rounded-2xl bg-secondary p-5">
      <h3 className="font-sans text-sm font-semibold text-muted-foreground">{title}</h3>
      <p className="mt-2 wrap-anywhere whitespace-pre-line">{text}</p>
    </section>
  );
}

interface MissingPointsProps {
  grade: Grade;
  missingPoints: readonly string[];
}

function MissingPoints({ grade, missingPoints }: MissingPointsProps): ReactElement {
  return (
    <section className="grid gap-2">
      <h3 className={cn('font-sans text-sm font-semibold', GRADE_LOOK[grade].color)}>Missing</h3>
      <ul className="grid list-disc gap-1 pl-5">
        {missingPoints.map((point) => (
          <li key={point} className="wrap-anywhere">
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
