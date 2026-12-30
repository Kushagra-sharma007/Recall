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

/** A title with more characters needs three lines or more in the normal size. */
export const LONG_TITLE_LENGTH = 50;
