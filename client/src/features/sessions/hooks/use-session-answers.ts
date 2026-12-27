import { useState } from 'react';

import type { ApiError } from '@/lib/api-error';
import { saveDraft } from '@/lib/draft-storage';

import { addResults, getAnswersToSubmit, getDraftAnswers } from '../review-answers';
import type { ReviewAnswer, ReviewAnswers, ReviewResult, SessionReview } from '../types';
import { useAnswerMcq, useSubmitAnswers } from './use-review-mutations';

export interface SessionAnswers {
  answers: ReviewAnswers;
  isChecking: boolean;
  error: ApiError | null;
  clearError: () => void;
  /** Checks the option at once. Without an option the learner does not know. */
  answerMcq: (questionId: string, optionId?: string) => void;
  writeAnswer: (questionId: string, text: string) => void;
  markDontKnow: (questionId: string) => void;
  /** Checks all short answers together. */
  submit: (onChecked: () => void) => void;
}

export function useSessionAnswers(reviews: readonly SessionReview[]): SessionAnswers {
  const [answers, setAnswers] = useState(() => getDraftAnswers(reviews));
  const mcqMutation = useAnswerMcq();
  const submission = useSubmission(answers, (results) => {
    setAnswers((current) => addResults(current, results));
  });

  function saveAnswer(questionId: string, answer: ReviewAnswer): void {
    setAnswers((current) => ({ ...current, [questionId]: answer }));
  }

  return {
    answers,
    isChecking: mcqMutation.isPending || submission.isPending,
    error: mcqMutation.error ?? submission.error,
    clearError() {
      mcqMutation.reset();
      submission.reset();
    },
    answerMcq(questionId, optionId) {
      const dontKnow = optionId === undefined;
      mcqMutation.mutate(
        { questionId, optionId, dontKnow },
        {
          onSuccess: (result) => {
            saveAnswer(questionId, { text: optionId ?? '', dontKnow, result });
          },
        },
      );
    },
    writeAnswer(questionId, text) {
      saveDraft(questionId, text);
      saveAnswer(questionId, { text, dontKnow: false });
    },
    markDontKnow(questionId) {
      saveAnswer(questionId, { text: '', dontKnow: true });
    },
    submit: submission.submit,
  };
}

interface Submission {
  isPending: boolean;
  error: ApiError | null;
  reset: () => void;
  submit: (onChecked: () => void) => void;
}

/** Sends the short answers that are not checked yet, or finishes at once when there are none. */
function useSubmission(
  answers: ReviewAnswers,
  onResults: (results: readonly ReviewResult[]) => void,
): Submission {
  const { mutate, isPending, error, reset } = useSubmitAnswers();

  function submit(onChecked: () => void): void {
    const answersToSubmit = getAnswersToSubmit(answers);
    if (answersToSubmit.length === 0) {
      onChecked();
      return;
    }
    mutate(
      { answers: answersToSubmit },
      {
        onSuccess: ({ results }) => {
          onResults(results);
          onChecked();
        },
      },
    );
  }

  return { isPending, error, reset, submit };
}
