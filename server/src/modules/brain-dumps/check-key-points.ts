import { z } from 'zod';

import { BRAIN_DUMP_CHECK_TIME_LIMIT_MS } from '../../common/constants/lessons';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { hasKeywordsOf } from '../../core/grading/keyword-matching';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import { logOrRethrowProviderError } from '../../infrastructure/log-or-rethrow-provider-error';
import type { ChecklistItem } from './brain-dump.types';
import { buildKeyPointsPrompt } from './key-points.prompt';

export interface KeyPointCheck {
  checklist: ChecklistItem[];
  isApproximate: boolean;
}

/** Finds the key points the text covers. When the AI cannot answer, the words are compared instead. */
export async function checkKeyPoints(
  llm: ILLMProvider,
  keyPoints: readonly string[],
  text: string,
): Promise<KeyPointCheck> {
  try {
    const checklist = await withTimeLimit(
      checkWithAi(llm, keyPoints, text),
      BRAIN_DUMP_CHECK_TIME_LIMIT_MS,
      new ExternalServiceError('AI', 'checking the brain dump took too long'),
    );
    return { checklist, isApproximate: false };
  } catch (error) {
    logOrRethrowProviderError(error);
    return { checklist: checkWithKeywords(keyPoints, text), isApproximate: true };
  }
}

async function checkWithAi(
  llm: ILLMProvider,
  keyPoints: readonly string[],
  text: string,
): Promise<ChecklistItem[]> {
  const answerSchema = z.object({
    coveredNumbers: z.array(z.int().min(1).max(keyPoints.length)),
  });
  const { coveredNumbers } = await generateStructured(
    llm,
    buildKeyPointsPrompt(keyPoints, text),
    answerSchema,
  );
  return keyPoints.map((keyPoint, index) => ({
    keyPoint,
    covered: coveredNumbers.includes(index + 1),
  }));
}

function checkWithKeywords(keyPoints: readonly string[], text: string): ChecklistItem[] {
  return keyPoints.map((keyPoint) => ({ keyPoint, covered: hasKeywordsOf(keyPoint, text) }));
}
