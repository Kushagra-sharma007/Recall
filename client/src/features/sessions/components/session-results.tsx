import type { ReactElement } from 'react';

import { getCheckedQuestions } from '../checked-questions';
import { countText } from '../session-text';
import type { ReviewAnswers, TodaySession } from '../types';
import { ResultCard } from './result-card';
import { ResultsActions } from './results-actions';
import { SessionHeader } from './session-header';
import { SessionSummary } from './session-summary';

interface SessionResultsProps {
  session: TodaySession;
  answers: ReviewAnswers;
  onReviewMore: () => void;
}

export function SessionResults({
  session: { reviews, newLesson, remainingDue },
  answers,
  onReviewMore,
}: SessionResultsProps): ReactElement {
  const questions = getCheckedQuestions(reviews, answers);
  const stillDue = reviews.length - questions.length + remainingDue;

  return (
    <>
      <SessionHeader reviews={reviews} answers={answers} closeText="Close" progressText="Results" />
      <main className="mx-auto grid max-w-4xl grid-cols-1 gap-6 px-6 pt-4 pb-16">
        <SessionSummary questions={questions} />
        {questions.map((question) => (
          <ResultCard key={question.review.questionId} question={question} />
        ))}
        {stillDue > 0 && (
          <p className="text-center text-sm text-muted-foreground">
            Still due today: {countText(stillDue, 'question')}.
          </p>
        )}
        <ResultsActions
          newLesson={newLesson}
          onReviewMore={stillDue > 0 ? onReviewMore : undefined}
        />
      </main>
    </>
  );
}
