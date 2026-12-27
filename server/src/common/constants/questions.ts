export const QUESTION_TYPE = {
  MCQ: 'MCQ',
  SHORT_ANSWER: 'SHORT_ANSWER',
} as const;

export type QuestionType = (typeof QUESTION_TYPE)[keyof typeof QUESTION_TYPE];

/** The letters of the four options of an MCQ, in their order on the screen. */
export const OPTION_LETTERS = 'ABCD';
export const WRONG_OPTION_COUNT = OPTION_LETTERS.length - 1;
export const ANSWER_POINT_COUNT = { MIN: 2, MAX: 3 } as const;
export const QUESTION_MAX_WORDS = 25;
/** For every text of a question that the learner edits. */
export const QUESTION_TEXT_MAX_LENGTH = 1_000;
/** After this the questions are made without the AI, so the learner never waits longer. */
export const QUESTION_WRITING_TIME_LIMIT_MS = 30_000;
