export const TOPIC_MAX_LENGTH = 200;

export const SUGGESTED_TOPICS = [
  'System design basics',
  'Docker for beginners',
  'How HTTPS works',
  'React useEffect',
] as const;

/** The server's error code for a topic that is not for learning. */
export const NOT_LEARNING_TOPIC_CODE = 'NOT_LEARNING_TOPIC';
