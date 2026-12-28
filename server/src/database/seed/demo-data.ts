import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

import { GRADE } from '../../common/constants/grading';
import { TOPIC_MODE } from '../../common/constants/topics';

/** Every date is counted back from today, so the demo account looks the same on any day. */
const daysAgoSchema = z.int().min(1);

const questionSchema = z.looseObject({
  /** Whether the learner remembered the key point right after the lesson. */
  isCovered: z.boolean(),
  isStarred: z.boolean().optional(),
  /** The oldest review first. */
  reviews: z.array(z.object({ daysAgo: daysAgoSchema, grade: z.enum(GRADE) })),
});

const lessonSchema = z.object({
  overview: z.string(),
  keyPoints: z.array(z.string()),
  example: z.string(),
  commonMistakes: z.array(z.string()),
  sources: z.array(z.object({ title: z.string(), url: z.url() })),
  brainDump: z.string(),
  questions: z.array(questionSchema),
});

const daySchema = z.object({
  subtopics: z.array(z.object({ title: z.string(), minutes: z.int() })).min(1),
  completedDaysAgo: daysAgoSchema.optional(),
  lesson: lessonSchema.optional(),
});

const topicSchema = z.object({
  title: z.string(),
  mode: z.enum(TOPIC_MODE),
  minutesPerDay: z.int(),
  targetInDays: z.int().optional(),
  days: z.array(daySchema).min(1),
});

const demoDataSchema = z.object({
  /** One digit per day, yesterday first. */
  reviewsPerDay: z.string().regex(/^\d+$/),
  /** The oldest topic first. */
  topics: z.array(topicSchema),
});

export type DemoData = z.infer<typeof demoDataSchema>;
export type DemoTopic = z.infer<typeof topicSchema>;
export type DemoDay = z.infer<typeof daySchema>;
export type DemoLesson = z.infer<typeof lessonSchema>;
export type DemoQuestion = z.infer<typeof questionSchema>;

export function readDemoData(): DemoData {
  const file = readFileSync(join(__dirname, 'demo-data.json'), 'utf8');
  return demoDataSchema.parse(JSON.parse(file));
}
