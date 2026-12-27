import { z } from 'zod';

import { QUESTION_TEXT_MAX_LENGTH, QUESTION_TYPE } from '@/constants/questions';

import type { McqContent, ShortAnswerContent } from './types';

const optionalTextSchema = z
  .string()
  .trim()
  .max(QUESTION_TEXT_MAX_LENGTH, `Use at most ${QUESTION_TEXT_MAX_LENGTH} characters`);
const textSchema = optionalTextSchema.min(1, 'Write something here');

export const mcqFormSchema = z.object({
  type: z.literal(QUESTION_TYPE.MCQ),
  text: textSchema,
  explanation: textSchema,
  options: z
    .array(z.object({ optionId: z.string(), text: textSchema }))
    .superRefine((options, context) => {
      const texts = options.map(({ text }) => text.toLowerCase());
      texts.forEach((text, index) => {
        if (texts.indexOf(text) < index) {
          const message = 'Another option already says this';
          context.addIssue({ code: 'custom', message, path: [index, 'text'] });
        }
      });
    }),
  correctOptionId: z.string(),
}) satisfies z.ZodType<McqContent>;

export const shortAnswerFormSchema = z.object({
  type: z.literal(QUESTION_TYPE.SHORT_ANSWER),
  text: textSchema,
  explanation: textSchema,
  modelAnswer: textSchema,
  answerPoints: z
    .array(optionalTextSchema)
    .superRefine((points, context) => {
      if (points.every((point) => point === '')) {
        context.addIssue({ code: 'custom', message: 'Write at least one point', path: [0] });
      }
    })
    .transform((points) => points.filter((point) => point !== '')),
}) satisfies z.ZodType<ShortAnswerContent>;
