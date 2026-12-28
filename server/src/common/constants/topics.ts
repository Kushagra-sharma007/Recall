export const TOPIC_MODE = {
  SINGLE_LESSON: 'SINGLE_LESSON',
  PLAN: 'PLAN',
} as const;

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];

export const INPUT_TYPE = {
  TOPIC: 'TOPIC',
  ARTICLE_LINK: 'ARTICLE_LINK',
  YOUTUBE_LINK: 'YOUTUBE_LINK',
} as const;

export type InputType = (typeof INPUT_TYPE)[keyof typeof INPUT_TYPE];
export type LinkInputType = Exclude<InputType, typeof INPUT_TYPE.TOPIC>;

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
/** From the shortest subtopic up to the longest link in one day (30 sections of 20). */
export const PLAN_MINUTES_PER_DAY = { MIN: 5, MAX: 600 } as const;
