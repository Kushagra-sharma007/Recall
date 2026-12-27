export const BRAIN_DUMP_MAX_LENGTH = 5_000;
export const BRAIN_DUMP_RATE_LIMIT = { MAX_REQUESTS: 5, WINDOW_MS: 60_000 } as const;
/** After this the words are compared without the AI, so the learner never waits longer. */
export const BRAIN_DUMP_CHECK_TIME_LIMIT_MS = 30_000;
