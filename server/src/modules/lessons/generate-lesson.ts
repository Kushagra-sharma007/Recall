import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import type { LessonContent, OtherDays } from './lesson-content';
import { buildLessonPrompt } from './lesson.prompt';
import { type GeneratedLesson, generatedLessonSchema } from './lesson.validation';

/** Asks the AI to write a lesson from the sources only. */
export function generateLesson(
  llm: ILLMProvider,
  content: LessonContent & OtherDays,
  sources: readonly SearchResult[],
): Promise<GeneratedLesson> {
  return generateStructured(llm, buildLessonPrompt(content, sources), generatedLessonSchema);
}
