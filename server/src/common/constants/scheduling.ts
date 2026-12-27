export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 15, 30] as const;

export const FIRST_REVIEW_STEP = { MISSED: 0, REMEMBERED: 1 } as const;

/** The step a question goes back to after a WRONG answer. */
export const RESET_STEP = 0;

export const MAX_BALANCING_SHIFT_DAYS = 7;
