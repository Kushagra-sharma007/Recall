export const TOPIC_MODE = {
  SINGLE_LESSON: 'SINGLE_LESSON',
  PLAN: 'PLAN',
} as const;

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];

/** Article and YouTube links get their own input types when they are supported. */
export const INPUT_TYPE = { TOPIC: 'TOPIC' } as const;

export type InputType = (typeof INPUT_TYPE)[keyof typeof INPUT_TYPE];

/** A locked day opens on the day after the previous one is completed. */
export const PLAN_DAY_STATUS = {
  LOCKED: 'LOCKED',
  AVAILABLE: 'AVAILABLE',
  COMPLETED: 'COMPLETED',
} as const;

export type PlanDayStatus = (typeof PLAN_DAY_STATUS)[keyof typeof PLAN_DAY_STATUS];

/** A day with a lower score is followed by a revision day before the next day opens. */
export const REVISION_DAY_BELOW_PERCENT = 40;

export const ANALYSIS_TIME_LIMIT_MS = 45_000;
/** An analysis that never becomes a topic is deleted after a day. */
export const ANALYSIS_TTL_SECONDS = 24 * 60 * 60;
export const ANALYSIS_RATE_LIMIT = { MAX_REQUESTS: 5, WINDOW_MS: 60_000 } as const;
export const SUBTOPIC_COUNT = { MIN: 1, MAX: 15 } as const;
export const SUBTOPIC_MINUTES = { MIN: 5, MAX: 20 } as const;
export const SUBTOPIC_TITLE_MAX_WORDS = 8;
/** From the shortest daily study time up to the longest topic in one day (15 subtopics of 20). */
export const PLAN_MINUTES_PER_DAY = { MIN: 10, MAX: 300 } as const;
