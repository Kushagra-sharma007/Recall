export const GRADE = {
  CORRECT: 'CORRECT',
  PARTIAL: 'PARTIAL',
  WRONG: 'WRONG',
} as const;

export type Grade = (typeof GRADE)[keyof typeof GRADE];

export const GRADE_MIN_PERCENT = { CORRECT: 80, PARTIAL: 40 } as const;

export const DONT_KNOW_GRADE = GRADE.WRONG;

export const FULL_PERCENT = 100;

/** A point counts as found when the answer has at least this share of its longer words. */
export const KEYWORD_MATCH = { MIN_WORD_LENGTH: 4, MIN_PERCENT: 50 } as const;

/** Endings that do not change what a word is about: "predict", "predicts", "prediction". */
export const WORD_ENDINGS: readonly string[] = ['s', 'es', 'd', 'ed', 'ing', 'ion', 'ions'];
