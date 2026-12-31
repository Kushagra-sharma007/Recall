import { z } from 'zod';

import { TOPIC_MAX_LENGTH } from '../../common/constants/ai';
import { LINK_MAX_LENGTH } from '../../common/constants/links';
import {
  PLAN_MINUTES_PER_DAY,
  SUBTOPIC_COUNT,
  SUBTOPIC_MINUTES,
  TOPIC_MODE,
} from '../../common/constants/topics';
import { calendarDateSchema } from '../../common/utils/calendar-date-schema';
import type { Subtopic } from '../../core/planning/plan-sizer';
import { refusedTopicSchema } from '../topic-ai/topic-ai.validation';
import { looksLikeLink, parseLink } from './link';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreateTopicRequest,
  UpdateTopicRequest,
} from './topic.types';

export const analyzeTopicRequestSchema = z.object({
  input: z
    .string()
    .trim()
    .min(1, 'Enter a topic or a link')
    .refine((input) => looksLikeLink(input) || input.length <= TOPIC_MAX_LENGTH, {
      error: `A topic can have at most ${String(TOPIC_MAX_LENGTH)} characters`,
    })
    .refine((input) => !looksLikeLink(input) || isValidLink(input), {
      error: 'This link is not valid. Copy the full address of the page',
    }),
}) satisfies z.ZodType<AnalyzeTopicRequest>;

function isValidLink(input: string): boolean {
  return input.length <= LINK_MAX_LENGTH && parseLink(input) !== undefined;
}

const analysisIdSchema = z.string().min(1);

const minutesPerDaySchema = z.int().min(PLAN_MINUTES_PER_DAY.MIN).max(PLAN_MINUTES_PER_DAY.MAX);

export const checkTargetDateRequestSchema = z.object({
  analysisId: analysisIdSchema,
  targetDate: calendarDateSchema,
}) satisfies z.ZodType<CheckTargetDateRequest>;

export const createTopicRequestSchema = z.object({
  analysisId: analysisIdSchema,
  mode: z.enum(TOPIC_MODE),
  targetDate: calendarDateSchema.optional(),
  minutesPerDay: minutesPerDaySchema.optional(),
}) satisfies z.ZodType<CreateTopicRequest>;

export const updateTopicRequestSchema = z
  .object({
    targetDate: calendarDateSchema.nullable().optional(),
    minutesPerDay: minutesPerDaySchema.optional(),
  })
  .refine(({ targetDate, minutesPerDay }) => targetDate !== undefined || minutesPerDay, {
    error: 'Send a target date or minutes per day',
  }) satisfies z.ZodType<UpdateTopicRequest>;

const subtopicSchema = z.object({
  title: z.string().trim().min(1),
  minutes: z.int().min(SUBTOPIC_MINUTES.MIN).max(SUBTOPIC_MINUTES.MAX),
}) satisfies z.ZodType<Subtopic>;

const subtopicsSchema = z.object({
  subtopics: z.array(subtopicSchema).min(SUBTOPIC_COUNT.MIN).max(SUBTOPIC_COUNT.MAX),
});

/** The AI answers with a refusal or with the subtopics. */
export const subtopicsAnswerSchema = z.union([refusedTopicSchema, subtopicsSchema]);

const namedSectionSchema = z.object({
  number: z.int().min(1),
  title: z.string().trim().min(1),
});

/** The AI answers with a refusal or with a name for the sections of a link. */
export const sectionsAnswerSchema = z.union([
  refusedTopicSchema,
  z.object({ sections: z.array(namedSectionSchema).min(1) }),
]);
