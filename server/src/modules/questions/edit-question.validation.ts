import { z } from 'zod';

import {
  ANSWER_POINT_COUNT,
  OPTION_LETTERS,
  QUESTION_TEXT_MAX_LENGTH,
  QUESTION_TYPE,
} from '../../common/constants/questions';
import { areAllDifferent } from './are-all-different';
import type { QuestionContent } from './question.types';

const textSchema = z.string().trim().min(1).max(QUESTION_TEXT_MAX_LENGTH);
const optionIdSchema = z.enum(Array.from(OPTION_LETTERS));

const optionsSchema = z
  .array(z.object({ optionId: optionIdSchema, text: textSchema }))
  .refine((options) => options.map(({ optionId }) => optionId).join('') === OPTION_LETTERS, {
    error: `Send the options ${OPTION_LETTERS} in this order`,
  })
  .refine((options) => areAllDifferent(options.map(({ text }) => text)), {
    error: 'Two options are the same',
  });

/** The whole content of a question, after the learner changed it. */
export const editQuestionRequestSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal(QUESTION_TYPE.MCQ),
    text: textSchema,
    explanation: textSchema,
    options: optionsSchema,
    correctOptionId: optionIdSchema,
  }),
  z.object({
    type: z.literal(QUESTION_TYPE.SHORT_ANSWER),
    text: textSchema,
    explanation: textSchema,
    modelAnswer: textSchema,
    // A question made without the AI has only one answer point.
    answerPoints: z.array(textSchema).min(1).max(ANSWER_POINT_COUNT.MAX),
  }),
]) satisfies z.ZodType<QuestionContent>;
