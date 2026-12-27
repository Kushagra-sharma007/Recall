export const AI_REQUEST_TIMEOUT_MS = 20_000;
export const SEARCH_TIMEOUT_MS = 10_000;
export const SEARCH_MAX_RESULTS = 5;
/** Tavily refuses longer searches. */
export const SEARCH_QUERY_MAX_LENGTH = 400;
export const SOURCE_MAX_CHARACTERS = 1_000;
/** Thinking counts as output too, and the Groq model thinks more before it answers. */
export const AI_MAX_OUTPUT_TOKENS = { GEMINI: 2_048, GROQ: 4_096 } as const;
export const AI_RESPONSE_ATTEMPTS = 2;
export const AI_BUSY_RETRY_DELAY_MS = 1_500;
export const LESSON_TIME_LIMIT_MS = 45_000;
export const LESSON_RATE_LIMIT = { MAX_REQUESTS: 5, WINDOW_MS: 60_000 } as const;
export const TOPIC_MAX_LENGTH = 200;
export const SOURCE_CACHE_DAYS = 7;
export const SOURCE_CACHE_TTL_SECONDS = SOURCE_CACHE_DAYS * 24 * 60 * 60;
export const SOURCE_CACHE_TIMEOUT_MS = 2_000;
export const LESSON_KEY_POINTS = { MIN: 3, MAX: 6 } as const;
export const LESSON_COMMON_MISTAKES = { MIN: 1, MAX: 4 } as const;
export const LESSON_MAX_WORDS = { PARAGRAPH: 60, SENTENCE: 25 } as const;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
