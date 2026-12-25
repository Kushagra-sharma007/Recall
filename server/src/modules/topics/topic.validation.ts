import { z } from 'zod';

import { SUBTOPIC_COUNT, SUBTOPIC_MINUTES } from '../../common/constants/topics';
import type { Subtopic } from '../../core/planning/plan-sizer';
import { refusedTopicSchema } from '../lessons/lesson.validation';

const subtopicSchema = z.object({
  title: z.string().trim().min(1),
  minutes: z.int().min(SUBTOPIC_MINUTES.MIN).max(SUBTOPIC_MINUTES.MAX),
}) satisfies z.ZodType<Subtopic>;

const subtopicsSchema = z.object({
  subtopics: z.array(subtopicSchema).min(SUBTOPIC_COUNT.MIN).max(SUBTOPIC_COUNT.MAX),
});

/** The AI answers with a refusal or with the subtopics. */
export const subtopicsAnswerSchema = z.union([refusedTopicSchema, subtopicsSchema]);
