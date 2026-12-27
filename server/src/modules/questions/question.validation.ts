import { z } from 'zod';

import {
  ANSWER_POINT_COUNT,
  QUESTION_TYPE,
  WRONG_OPTION_COUNT,
} from '../../common/constants/questions';

const textSchema = z.string().trim().min(1);

const mcqAnswerSchema = z
  .object({
    type: z.literal(QUESTION_TYPE.MCQ),
    text: textSchema,
    correctOption: textSchema,
    wrongOptions: z.array(textSchema).length(WRONG_OPTION_COUNT),
    explanation: textSchema,
  })
  .refine(hasDifferentOptions, { error: 'Two options are the same' });

const shortAnswerSchema = z.object({
  type: z.literal(QUESTION_TYPE.SHORT_ANSWER),
  text: textSchema,
  modelAnswer: textSchema,
  answerPoints: z.array(textSchema).min(ANSWER_POINT_COUNT.MIN).max(ANSWER_POINT_COUNT.MAX),
  explanation: textSchema,
});

export type McqAnswer = z.infer<typeof mcqAnswerSchema>;
export type QuestionAnswer = McqAnswer | z.infer<typeof shortAnswerSchema>;

/** What the AI answers: one question for every key point, in the same order. */
export function buildQuestionsAnswerSchema(
  keyPointCount: number,
): z.ZodType<{ questions: QuestionAnswer[] }> {
  return z.object({
    questions: z
      .array(z.discriminatedUnion('type', [mcqAnswerSchema, shortAnswerSchema]))
      .length(keyPointCount),
  });
}

function hasDifferentOptions(mcq: { correctOption: string; wrongOptions: string[] }): boolean {
  const options = [mcq.correctOption, ...mcq.wrongOptions].map((option) => option.toLowerCase());
  return new Set(options).size === options.length;
}
