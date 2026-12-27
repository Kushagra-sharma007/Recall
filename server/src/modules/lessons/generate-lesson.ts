import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import type { LessonContent } from './lesson-content';
import { buildLessonPrompt } from './lesson.prompt';
import { type GeneratedLesson, lessonAnswerSchema } from './lesson.validation';
import { NotLearningTopicError } from './not-learning-topic-error';

/** Asks the AI to write a lesson from the sources only. */
export async function generateLesson(
  llm: ILLMProvider,
  content: LessonContent,
  sources: readonly SearchResult[],
): Promise<GeneratedLesson> {
  const answer = await generateStructured(
    llm,
    buildLessonPrompt(content, sources),
    lessonAnswerSchema,
  );
  if ('isLearningTopic' in answer) {
    throw new NotLearningTopicError();
  }
  return answer;
}
