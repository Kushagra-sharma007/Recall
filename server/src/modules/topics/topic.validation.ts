import { z } from 'zod';

import { TOPIC_MAX_LENGTH } from '../../common/constants/ai';
import {
  PLAN_MINUTES_PER_DAY,
  SUBTOPIC_COUNT,
  SUBTOPIC_MINUTES,
  TOPIC_MODE,
} from '../../common/constants/topics';
import type { Subtopic } from '../../core/planning/plan-sizer';
import { refusedTopicSchema } from '../lessons/lesson.validation';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreateTopicRequest,
} from './topic.types';

export const analyzeTopicRequestSchema = z.object({
  input: z.string().trim().min(1, 'Enter a topic').max(TOPIC_MAX_LENGTH),
}) satisfies z.ZodType<AnalyzeTopicRequest>;

const analysisIdSchema = z.string().min(1);
const targetDateSchema = z.iso.date('Must be a real date, for example 2026-12-31');

export const checkTargetDateRequestSchema = z.object({
  analysisId: analysisIdSchema,
  targetDate: targetDateSchema,
}) satisfies z.ZodType<CheckTargetDateRequest>;

export const createTopicRequestSchema = z.object({
  analysisId: analysisIdSchema,
  mode: z.enum(TOPIC_MODE),
  targetDate: targetDateSchema.optional(),
  minutesPerDay: z.int().min(PLAN_MINUTES_PER_DAY.MIN).max(PLAN_MINUTES_PER_DAY.MAX).optional(),
}) satisfies z.ZodType<CreateTopicRequest>;

const subtopicSchema = z.object({
  title: z.string().trim().min(1),
  minutes: z.int().min(SUBTOPIC_MINUTES.MIN).max(SUBTOPIC_MINUTES.MAX),
}) satisfies z.ZodType<Subtopic>;

const subtopicsSchema = z.object({
  subtopics: z.array(subtopicSchema).min(SUBTOPIC_COUNT.MIN).max(SUBTOPIC_COUNT.MAX),
});

/** The AI answers with a refusal or with the subtopics. */
export const subtopicsAnswerSchema = z.union([refusedTopicSchema, subtopicsSchema]);
