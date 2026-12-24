import type { QuestionType } from './questions';

export const QUESTION_MINUTES: Record<QuestionType, number> = { MCQ: 0.5, SHORT_ANSWER: 1.5 };

/** One new lesson with its brain dump. */
export const NEW_LESSON_MINUTES = 8;
