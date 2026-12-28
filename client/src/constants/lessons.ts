/** Long enough for a link. The server allows at most 200 characters for a topic. */
export const TOPIC_INPUT_MAX_LENGTH = 2000;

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

/** Server errors that only ask for another topic, so they are not shown as a failure. */
export const TRY_ANOTHER_TOPIC_CODES: readonly string[] = [
  'NOT_LEARNING_TOPIC',
  'LINK_NOT_READABLE',
];
