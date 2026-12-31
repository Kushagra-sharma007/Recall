import { z } from 'zod';

import { OPTION_LETTERS } from '../../common/constants/questions';
import { ANSWER_MAX_LENGTH, MAX_ANSWERS_PER_SUBMIT } from '../../common/constants/reviews';
import type { AnswerMcqRequest, SubmitAnswersRequest } from './review.types';

const questionIdSchema = z.string().trim().min(1);
const dontKnowSchema = z.boolean().default(false);

export const answerMcqRequestSchema = z
  .object({
    questionId: questionIdSchema,
    optionId: z.enum(Array.from(OPTION_LETTERS)).optional(),
    dontKnow: dontKnowSchema,
  })
  .refine(({ optionId, dontKnow }) => dontKnow || optionId !== undefined, {
    path: ['optionId'],
    error: 'Choose an option, or say that you do not know',
  }) satisfies z.ZodType<AnswerMcqRequest>;

const submittedAnswerSchema = z
  .object({
    questionId: questionIdSchema,
    text: z.string().trim().max(ANSWER_MAX_LENGTH).default(''),
    dontKnow: dontKnowSchema,
  })
  .refine(({ text, dontKnow }) => dontKnow || text !== '', {
    path: ['text'],
    error: 'Write an answer, or say that you do not know',
  });

export const submitAnswersRequestSchema = z.object({
  answers: z.array(submittedAnswerSchema).min(1).max(MAX_ANSWERS_PER_SUBMIT),
}) satisfies z.ZodType<SubmitAnswersRequest>;
