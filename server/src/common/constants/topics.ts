export const TOPIC_MODE = {
  SINGLE_LESSON: 'SINGLE_LESSON',
  PLAN: 'PLAN',
} as const;

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];
