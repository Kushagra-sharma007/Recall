export const TOPIC_MAX_LENGTH = 200;

export const BRAIN_DUMP_MAX_LENGTH = 5000;

export const SUGGESTED_TOPICS = [
  'System design basics',
  'Docker for beginners',
  'How HTTPS works',
  'React useEffect',
] as const;

/** Every lesson is about the same length; the time includes writing what you remember. */
export const LESSON_MINUTES = 8;

export const LESSON_STEP = {
  READ: 'Read',
  WRITE: 'Write what you remember',
  CHECK: 'Check',
} as const;

/** The steps of a lesson in their order. */
export const LESSON_STEPS = [LESSON_STEP.READ, LESSON_STEP.WRITE, LESSON_STEP.CHECK] as const;

/** The server's error code for a topic that is not for learning. */
export const NOT_LEARNING_TOPIC_CODE = 'NOT_LEARNING_TOPIC';
