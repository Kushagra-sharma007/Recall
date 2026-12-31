export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 15, 30] as const;

export const FIRST_REVIEW_STEP = { MISSED: 0, REMEMBERED: 1 } as const;

/** The step a question goes back to after a WRONG answer. */
export const RESET_STEP = 0;

export const MAX_BALANCING_SHIFT_DAYS = 7;

/** What a learner can choose as the next review date of a question. */
export const REVISIT_OPTION = {
  RECOMMENDED: 'RECOMMENDED',
  TOMORROW: 'TOMORROW',
  THREE_DAYS: 'THREE_DAYS',
  ONE_WEEK: 'ONE_WEEK',
  CUSTOM_DATE: 'CUSTOM_DATE',
} as const;

export type RevisitOption = (typeof REVISIT_OPTION)[keyof typeof REVISIT_OPTION];

export const REVISIT_OPTION_DAYS = { TOMORROW: 1, THREE_DAYS: 3, ONE_WEEK: 7 } as const;
