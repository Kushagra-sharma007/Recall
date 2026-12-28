import { z } from 'zod';

import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from '../../common/constants/auth';
import type { LoginRequest, RegisterRequest } from './auth.types';

const emailSchema = z.string().trim().pipe(z.email());

export const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: emailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH)
    .refine((password) => Buffer.byteLength(password) <= PASSWORD_MAX_BYTES, {
      error: 'This password is too long',
    }),
}) satisfies z.ZodType<RegisterRequest>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
}) satisfies z.ZodType<LoginRequest>;
