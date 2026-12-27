import { Star } from 'lucide-react';
import type { ReactElement } from 'react';

import { QUESTION_TYPE_TEXT } from '@/constants/questions';
import { TopicDot } from '@/features/sessions/components/topic-dot';
import { GRADE_LOOK } from '@/features/sessions/grade-look';
import { formatUpcomingDay } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import { useStarInList } from '../hooks/use-starred-questions';
import type { QuestionDetail } from '../types';
import { DeleteQuestionButton } from './delete-question-button';

export function QuestionRow({ question }: { question: QuestionDetail }): ReactElement {
  const { questionId, text } = question;

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-t px-5 py-5 first:border-t-0 md:grid-cols-[auto_minmax(0,1fr)_8rem_auto] md:px-8">
      <StarToggle question={question} />
      <div className="grid grid-cols-1 gap-2">
        <h2 className="font-sans font-medium wrap-anywhere">{text}</h2>
        <QuestionFacts question={question} />
      </div>
      <NextReview question={question} />
      <DeleteQuestionButton questionId={questionId} text={text} />
    </li>
  );
}

function StarToggle({ question }: { question: QuestionDetail }): ReactElement {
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

function QuestionFacts({ question }: { question: QuestionDetail }): ReactElement {
  const { topicTitle, topicMemoryPercent, type, lastGrade } = question;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <span className="flex max-w-full items-center gap-2">
        <TopicDot memoryPercent={topicMemoryPercent} />
        <span className="min-w-0 truncate">{topicTitle}</span>
      </span>
      <span>{QUESTION_TYPE_TEXT[type]}</span>
      {lastGrade && (
        <span>
          Last time{' '}
          <span className={cn('font-semibold lowercase', GRADE_LOOK[lastGrade].color)}>
            {GRADE_LOOK[lastGrade].text}
          </span>
        </span>
      )}
    </div>
  );
}

function NextReview({
  question: { isDue, nextReviewDate },
}: {
  question: QuestionDetail;
}): ReactElement {
  return (
    <p className="order-last col-span-2 col-start-2 text-sm md:order-none md:col-span-1 md:col-start-auto md:text-base">
      <span className="text-muted-foreground md:sr-only">Next review </span>
      {isDue ? (
        <span className="font-semibold text-primary">Due today</span>
      ) : (
        <span className="inline-block md:first-letter:uppercase">
          {formatUpcomingDay(nextReviewDate)}
        </span>
      )}
    </p>
  );
}
