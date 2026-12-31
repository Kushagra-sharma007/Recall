import { QUESTION_TYPE } from '@/constants/questions';
import { getDraft } from '@/lib/draft-storage';

import type {
  ReviewAnswer,
  ReviewAnswers,
  ReviewResult,
  SessionReview,
  SubmittedAnswer,
} from './types';

/** The short answers the learner wrote before leaving the session without submitting. */
export function getDraftAnswers(reviews: readonly SessionReview[]): ReviewAnswers {
  return Object.fromEntries(
    reviews
      .filter((review) => review.type === QUESTION_TYPE.SHORT_ANSWER)
      .map(({ questionId }) => [questionId, { text: getDraft(questionId), dontKnow: false }]),
  );
}

export function isAnswered(answer: ReviewAnswer | undefined): boolean {
  return answer !== undefined && (answer.dontKnow || answer.text.trim() !== '');
}

/** The answers that are not checked yet. Questions without an answer are left out. */
export function getAnswersToSubmit(answers: ReviewAnswers): SubmittedAnswer[] {
  return Object.entries(answers).flatMap(([questionId, answer]) =>
    answer !== undefined && answer.result === undefined && isAnswered(answer)
      ? [{ questionId, text: answer.text, dontKnow: answer.dontKnow }]
      : [],
  );
}

export function addResults(
  answers: ReviewAnswers,
  results: readonly ReviewResult[],
): ReviewAnswers {
  const newAnswers: Record<string, ReviewAnswer | undefined> = { ...answers };
  for (const result of results) {
    const answer = answers[result.questionId];
    if (answer !== undefined) {
      newAnswers[result.questionId] = { ...answer, result };
    }
  }
  return newAnswers;
}
