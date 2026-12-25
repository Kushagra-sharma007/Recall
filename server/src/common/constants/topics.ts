export const TOPIC_MODE = {
  SINGLE_LESSON: 'SINGLE_LESSON',
  PLAN: 'PLAN',
} as const;

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];

export const SUBTOPIC_COUNT = { MIN: 1, MAX: 15 } as const;
export const SUBTOPIC_MINUTES = { MIN: 5, MAX: 20 } as const;
export const SUBTOPIC_TITLE_MAX_WORDS = 8;
