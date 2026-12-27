export const TOPIC_MODE = {
  SINGLE_LESSON: 'SINGLE_LESSON',
  PLAN: 'PLAN',
} as const;

export const PLAN_DAY_STATUS = {
  LOCKED: 'LOCKED',
  AVAILABLE: 'AVAILABLE',
  COMPLETED: 'COMPLETED',
} as const;

/** The server's error code for a record that does not exist, such as an expired analysis. */
export const NOT_FOUND_CODE = 'NOT_FOUND';
