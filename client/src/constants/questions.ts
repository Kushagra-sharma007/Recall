export const QUESTION_TYPE = { MCQ: 'MCQ', SHORT_ANSWER: 'SHORT_ANSWER' } as const;

export const QUESTION_TYPE_TEXT = {
  [QUESTION_TYPE.MCQ]: 'MCQ',
  [QUESTION_TYPE.SHORT_ANSWER]: 'Short answer',
} as const;

export const GRADE = { CORRECT: 'CORRECT', PARTIAL: 'PARTIAL', WRONG: 'WRONG' } as const;

export const REVISIT_OPTION = {
  RECOMMENDED: 'RECOMMENDED',
  TOMORROW: 'TOMORROW',
  THREE_DAYS: 'THREE_DAYS',
  ONE_WEEK: 'ONE_WEEK',
  CUSTOM_DATE: 'CUSTOM_DATE',
} as const;

/** The same limit as on the server. */
export const ANSWER_MAX_LENGTH = 1000;

/** With more questions than this the progress bar needs smaller gaps to fit on a phone. */
export const MAX_WIDE_PROGRESS_GAPS = 20;
