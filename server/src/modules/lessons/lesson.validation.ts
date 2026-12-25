import { z } from 'zod';

import {
  LESSON_COMMON_MISTAKES,
  LESSON_KEY_POINTS,
  TOPIC_MAX_LENGTH,
} from '../../common/constants/ai';
import type { LessonPreviewRequest } from './lesson.types';

export const lessonPreviewRequestSchema = z.object({
  topic: z.string().trim().min(1, 'Enter a topic').max(TOPIC_MAX_LENGTH),
}) satisfies z.ZodType<LessonPreviewRequest>;

/** The client opens source links, so only http(s) addresses are allowed. */
export const sourceUrlSchema = z.url({ protocol: /^https?$/ });

/** The part of the lesson the AI writes; title and sources are added by code. */
export const generatedLessonSchema = z.object({
  overview: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(LESSON_KEY_POINTS.MIN).max(LESSON_KEY_POINTS.MAX),
  example: z.string().min(1),
  commonMistakes: z
    .array(z.string().min(1))
    .min(LESSON_COMMON_MISTAKES.MIN)
    .max(LESSON_COMMON_MISTAKES.MAX),
});
