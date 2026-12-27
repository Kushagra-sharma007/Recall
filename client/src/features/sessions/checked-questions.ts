import { GRADE } from '@/constants/questions';

import type { Grade, ReviewAnswer, ReviewAnswers, ReviewResult, SessionReview } from './types';

/** A question of the session with the learner's answer and its result. */
export interface CheckedQuestion {
  review: SessionReview;
  answer: ReviewAnswer;
  result: ReviewResult;
}

/** The questions the learner answered. The ones to improve come first. */
export function getCheckedQuestions(
  reviews: readonly SessionReview[],
  answers: ReviewAnswers,
): CheckedQuestion[] {
  const questions = reviews.flatMap((review) => {
    const answer = answers[review.questionId];
    return answer?.result ? [{ review, answer, result: answer.result }] : [];
  });
  return [
    ...questions.filter(({ result }) => result.grade !== GRADE.CORRECT),
    ...questions.filter(({ result }) => result.grade === GRADE.CORRECT),
  ];
}

export function countGrade(questions: readonly CheckedQuestion[], grade: Grade): number {
  return questions.filter(({ result }) => result.grade === grade).length;
}

export function getGivenAnswer({ review, answer }: CheckedQuestion): string {
  if (answer.dontKnow) {
    return "I don't know";
  }
  return getOptionText(review, answer.text) ?? answer.text;
}

export function getRightAnswer({ review, result }: CheckedQuestion): string {
  return result.modelAnswer ?? getOptionText(review, result.correctOptionId) ?? '';
}

function getOptionText(review: SessionReview, optionId: string | undefined): string | undefined {
  return review.options?.find((option) => option.optionId === optionId)?.text;
}
