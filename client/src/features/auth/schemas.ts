import { z } from 'zod';

import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from '@/constants/auth';

import type { LoginRequest, RegisterRequest } from './types';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .pipe(z.email('Enter a valid email, for example name@example.com'));

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
}) satisfies z.ZodType<LoginRequest>;

export const signUpFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name'),
  email: emailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
    .refine((password) => new TextEncoder().encode(password).length <= PASSWORD_MAX_BYTES, {
      error: 'This password is too long',
    }),
}) satisfies z.ZodType<RegisterRequest>;
