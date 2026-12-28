import type { Subtopic } from '../../core/planning/plan-sizer';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { NotLearningTopicError } from '../topic-ai/not-learning-topic-error';
import { buildSubtopicsPrompt } from './topic.prompt';
import { subtopicsAnswerSchema } from './topic.validation';

/** Asks the AI to break a topic into subtopics, in the order they are studied. */
export async function generateSubtopics(
  llm: ILLMProvider,
  topic: string,
  sources: readonly SearchResult[],
): Promise<Subtopic[]> {
  const answer = await generateStructured(
    llm,
    buildSubtopicsPrompt(topic, sources),
    subtopicsAnswerSchema,
  );
  if ('isLearningTopic' in answer) {
    throw new NotLearningTopicError();
  }
  return answer.subtopics;
}
