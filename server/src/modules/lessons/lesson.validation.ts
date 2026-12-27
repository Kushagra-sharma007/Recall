import { z } from 'zod';

import { LESSON_COMMON_MISTAKES, LESSON_KEY_POINTS } from '../../common/constants/ai';
import type { OpenLessonRequest } from './lesson.types';

export const openLessonRequestSchema = z.object({
  topicId: z.string().min(1),
  dayNumber: z.int().min(1),
}) satisfies z.ZodType<OpenLessonRequest>;

/** The client opens source links, so only http(s) addresses are allowed. */
export const sourceUrlSchema = z.url({ protocol: /^https?$/ });

/** The part of the lesson the AI writes; title and sources are added by code. */
const generatedLessonSchema = z.object({
  overview: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(LESSON_KEY_POINTS.MIN).max(LESSON_KEY_POINTS.MAX),
  example: z.string().min(1),
  commonMistakes: z
    .array(z.string().min(1))
    .min(LESSON_COMMON_MISTAKES.MIN)
    .max(LESSON_COMMON_MISTAKES.MAX),
});

export type GeneratedLesson = z.infer<typeof generatedLessonSchema>;

/** What the AI answers when a topic is not for learning. */
export const refusedTopicSchema = z.object({ isLearningTopic: z.literal(false) });

/** The AI answers with a refusal or with a lesson. */
export const lessonAnswerSchema = z.union([refusedTopicSchema, generatedLessonSchema]);
