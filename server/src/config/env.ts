import 'dotenv/config';
import { z } from 'zod';

import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL } from '../common/constants/ai';
import { DEFAULT_SMTP_PORT } from '../common/constants/notifications';

const JWT_SECRET_MIN_LENGTH = 32;
const DEFAULT_JWT_EXPIRES_IN = '1d';
/** A number with a time unit, as jsonwebtoken expects: "7d", "12h", "30m". */
const JWT_EXPIRES_IN_PATTERN = /^\d+(ms|s|m|h|d|w|y)$/;

const envSchema = z.object({
  NODE_ENV: z.string().optional(),
  PORT: z.coerce.number().int().positive(),
  MONGODB_URI: z.string().min(1),
  CLIENT_URL: z.url(),
  JWT_SECRET: z.string().min(JWT_SECRET_MIN_LENGTH),
  JWT_EXPIRES_IN: z.string().regex(JWT_EXPIRES_IN_PATTERN).default(DEFAULT_JWT_EXPIRES_IN),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().min(1).default(DEFAULT_GEMINI_MODEL),
  GROQ_API_KEY: z.string().optional(),
  GROQ_MODEL: z.string().min(1).default(DEFAULT_GROQ_MODEL),
  TAVILY_API_KEY: z.string().min(1),
  EXA_API_KEY: z.string().optional(),
  USE_MOCK_PROVIDERS: z.stringbool().default(false),
  // Without these three the app runs without emails.
  SMTP_HOST: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(DEFAULT_SMTP_PORT),
  EMAIL_FROM: z.string().optional(),
  ALLOW_DEMO_SEED: z.stringbool().default(false),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env = loadEnv();
