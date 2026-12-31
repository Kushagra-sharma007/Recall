import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { generatePath } from 'react-router';

import { CardHeader, CardLink } from '@/components/common/card-header';
import { LoadError } from '@/components/common/load-error';
import { LoadingSkeleton } from '@/components/common/loading-skeleton';
import { QUESTION_TYPE_TEXT, TOPIC_QUESTIONS_SHOWN } from '@/constants/questions';
import { ROUTES } from '@/constants/routes';
import { StarToggle } from '@/features/questions/components/star-toggle';
import type { QuestionDetail } from '@/features/questions/types';
import { useToday } from '@/features/settings/hooks/use-today';
import type { ApiError } from '@/lib/api-error';
import { formatUpcomingDay } from '@/lib/calendar-date';

import { QuestionPreviewsSkeleton } from './question-previews-skeleton';

interface TopicQuestionsProps {
  topicId: string;
  questionsQuery: UseQueryResult<QuestionDetail[], ApiError>;
}

/** The next questions of a topic, with a link to all of them. */
export function TopicQuestions({ topicId, questionsQuery }: TopicQuestionsProps): ReactElement {
  const { data: questions = [], error, isPending, refetch } = questionsQuery;

  return (
    <section className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-6 md:p-8">
      <CardHeader title="Questions">
        {questions.length > 0 && (
          <CardLink to={generatePath(ROUTES.TOPIC_QUESTIONS, { topicId })}>
            See all {questions.length}
          </CardLink>
        )}
      </CardHeader>
      {isPending && (
        <LoadingSkeleton label="Loading the questions…">
          <QuestionPreviewsSkeleton />
        </LoadingSkeleton>
      )}
      {error && <LoadError message={error.message} onRetry={() => void refetch()} />}
      {questionsQuery.data?.length === 0 && (
        <p className="text-muted-foreground">
          Every key point of a lesson becomes a question. They appear here after your first lesson.
        </p>
      )}
      <ul className="grid grid-cols-1 divide-y empty:hidden">
        {questions.slice(0, TOPIC_QUESTIONS_SHOWN).map((question) => (
          <QuestionPreview key={question.questionId} question={question} />
        ))}
      </ul>
    </section>
  );
}

function QuestionPreview({ question }: { question: QuestionDetail }): ReactElement {
  const today = useToday();
  return (
    <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <StarToggle question={question} />
      <div className="grid min-w-0 gap-1 pt-1">
        <span className="wrap-anywhere">{question.text}</span>
        <span className="text-sm text-muted-foreground">
          {QUESTION_TYPE_TEXT[question.type]} · next review{' '}
          {formatUpcomingDay(question.nextReviewDate, today)}
        </span>
      </div>
    </li>
  );
}
