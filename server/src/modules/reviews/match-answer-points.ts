import { z } from 'zod';

import { REVIEW_CHECK_TIME_LIMIT_MS } from '../../common/constants/reviews';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { hasKeywordsOf } from '../../core/grading/keyword-matching';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { logOrRethrowProviderError } from '../../infrastructure/log-or-rethrow-provider-error';
import { buildAnswerPointsPrompt } from './answer-points.prompt';

export interface WrittenAnswer {
  readonly questionId: string;
  readonly questionText: string;
  readonly answerPoints: readonly string[];
  readonly answer: string;
}

export interface PointMatch {
  readonly matchedPoints: readonly string[];
  readonly isApproximate: boolean;
}

/**
 * Finds the answer points every answer mentions, by question id. All answers are checked in one
 * request. When the AI cannot answer, the words are compared instead.
 */
export async function matchAnswerPoints(
  llm: ILLMProvider,
  answers: readonly WrittenAnswer[],
): Promise<Map<string, PointMatch>> {
  if (answers.length === 0) {
    return new Map();
  }
  try {
    return await withTimeLimit(
      matchWithAi(llm, answers),
      REVIEW_CHECK_TIME_LIMIT_MS,
      new ExternalServiceError('AI', 'checking the answers took too long'),
    );
  } catch (error) {
    logOrRethrowProviderError(error);
    return matchWithKeywords(answers);
  }
}

async function matchWithAi(
  llm: ILLMProvider,
  answers: readonly WrittenAnswer[],
): Promise<Map<string, PointMatch>> {
  const { results } = await generateStructured(
    llm,
    buildAnswerPointsPrompt(answers),
    buildAnswerPointsSchema(answers.length),
  );
  const pointNumbers = new Map(
    results.map(({ answerNumber, matchedPoints }) => [answerNumber, matchedPoints]),
  );
  return new Map(
    answers.map(({ questionId, answerPoints }, index) => {
      const numbers = pointNumbers.get(index + 1) ?? [];
      const matchedPoints = answerPoints.filter((_point, pointIndex) =>
        numbers.includes(pointIndex + 1),
      );
      return [questionId, { matchedPoints, isApproximate: false }];
    }),
  );
}

/** One result for every answer: as many results as answers, all with a different number. */
function buildAnswerPointsSchema(
  answerCount: number,
): z.ZodType<{ results: { answerNumber: number; matchedPoints: number[] }[] }> {
  const resultSchema = z.object({
    answerNumber: z.int().min(1).max(answerCount),
    matchedPoints: z.array(z.int().min(1)),
  });
  return z.object({
    results: z
      .array(resultSchema)
      .length(answerCount)
      .refine(
        (results) => new Set(results.map((result) => result.answerNumber)).size === answerCount,
        { error: 'An answer has no result' },
      ),
  });
}

function matchWithKeywords(answers: readonly WrittenAnswer[]): Map<string, PointMatch> {
  return new Map(
    answers.map(({ questionId, answerPoints, answer }) => {
      const matchedPoints = answerPoints.filter((point) => hasKeywordsOf(point, answer));
      return [questionId, { matchedPoints, isApproximate: true }];
    }),
  );
}
