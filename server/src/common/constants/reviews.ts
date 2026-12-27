export const ANSWER_MAX_LENGTH = 1_000;
/** More than the short answers that fit in the longest daily study time. */
export const MAX_ANSWERS_PER_SUBMIT = 50;
export const REVIEW_RATE_LIMIT = { MAX_REQUESTS: 5, WINDOW_MS: 60_000 } as const;
/** After this the words are compared without the AI, so the learner never waits longer. */
export const REVIEW_CHECK_TIME_LIMIT_MS = 30_000;
