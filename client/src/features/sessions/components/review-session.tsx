import { type ReactElement, useState } from 'react';

import { QUESTION_TYPE } from '@/constants/questions';
import { FormAlert } from '@/features/auth/components/form-alert';

import { type SessionAnswers, useSessionAnswers } from '../hooks/use-session-answers';
import { getAnswersToSubmit, isAnswered } from '../review-answers';
import type { SessionReview, TodaySession } from '../types';
import { McqOptions } from './mcq-options';
import { QuestionHeading } from './question-heading';
import { ReviewActions } from './review-actions';
import { SessionHeader } from './session-header';
import { SessionResults } from './session-results';
import { ShortAnswerBox } from './short-answer-box';

interface ReviewSessionProps {
  session: TodaySession;
  onReviewMore: () => void;
}

export function ReviewSession({ session, onReviewMore }: ReviewSessionProps): ReactElement {
  const [isFinished, setIsFinished] = useState(false);
  const sessionAnswers = useSessionAnswers(session.reviews);

  if (isFinished) {
    return (
      <SessionResults
        session={session}
        answers={sessionAnswers.answers}
        onReviewMore={onReviewMore}
      />
    );
  }
  return (
    <CurrentQuestion
      reviews={session.reviews}
      sessionAnswers={sessionAnswers}
      onFinished={() => {
        setIsFinished(true);
        window.scrollTo(0, 0);
      }}
    />
  );
}

interface CurrentQuestionProps {
  reviews: readonly SessionReview[];
  sessionAnswers: SessionAnswers;
  onFinished: () => void;
}

function CurrentQuestion({
  reviews,
  sessionAnswers,
  onFinished,
}: CurrentQuestionProps): ReactElement | null {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { answers, error, clearError } = sessionAnswers;
  const review = reviews[currentIndex];

  if (review === undefined) {
    return null;
  }
  return (
    <>
      <SessionHeader
        reviews={reviews}
        answers={answers}
        currentIndex={currentIndex}
        closeText="End session"
        progressText={`${currentIndex + 1} of ${reviews.length}`}
      />
      <main className="mx-auto grid max-w-3xl grid-cols-1 gap-8 px-6 pt-8 pb-16">
        <QuestionHeading review={review} />
        <AnswerArea key={review.questionId} review={review} sessionAnswers={sessionAnswers} />
        {error && <FormAlert message={error.message} />}
        <SessionActions
          review={review}
          reviews={reviews}
          currentIndex={currentIndex}
          sessionAnswers={sessionAnswers}
          onShowQuestion={(index) => {
            clearError();
            setCurrentIndex(index);
            window.scrollTo(0, 0);
          }}
          onFinished={onFinished}
        />
      </main>
    </>
  );
}

interface AnswerAreaProps {
  review: SessionReview;
  sessionAnswers: SessionAnswers;
}

function AnswerArea({ review, sessionAnswers }: AnswerAreaProps): ReactElement {
  const { questionId, type, options = [] } = review;
  const { answers, isChecking, answerMcq, writeAnswer } = sessionAnswers;

  if (type === QUESTION_TYPE.MCQ) {
    return (
      <McqOptions
        options={options}
        answer={answers[questionId]}
        isChecking={isChecking}
        onChoose={(optionId) => {
          answerMcq(questionId, optionId);
        }}
      />
    );
  }
  return (
    <ShortAnswerBox
      answer={answers[questionId]}
      isReadOnly={isChecking}
      onWrite={(text) => {
        writeAnswer(questionId, text);
      }}
    />
  );
}

interface SessionActionsProps {
  review: SessionReview;
  reviews: readonly SessionReview[];
  currentIndex: number;
  sessionAnswers: SessionAnswers;
  onShowQuestion: (index: number) => void;
  onFinished: () => void;
}

function SessionActions({
  review: { questionId, type },
  reviews,
  currentIndex,
  sessionAnswers,
  onShowQuestion,
  onFinished,
}: SessionActionsProps): ReactElement {
  const { answers, isChecking, answerMcq, markDontKnow, submit } = sessionAnswers;
  const hasAnswersToSubmit = getAnswersToSubmit(answers).length > 0;

  return (
    <ReviewActions
      isFirst={currentIndex === 0}
      isLast={currentIndex === reviews.length - 1}
      isChecking={isChecking}
      canSayDontKnow={!isAnswered(answers[questionId])}
      finishText={hasAnswersToSubmit ? 'Submit answers' : 'Finish session'}
      answeredCount={reviews.filter((review) => isAnswered(answers[review.questionId])).length}
      totalCount={reviews.length}
      onBack={() => {
        onShowQuestion(currentIndex - 1);
      }}
      onDontKnow={() => {
        if (type === QUESTION_TYPE.MCQ) {
          answerMcq(questionId);
        } else {
          markDontKnow(questionId);
        }
      }}
      onNext={() => {
        onShowQuestion(currentIndex + 1);
      }}
      onFinish={() => {
        submit(onFinished);
      }}
    />
  );
}
