import { ExternalServiceError } from '../../common/errors/http-errors';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider } from '../../infrastructure/search/search-provider';
import { buildLessonPrompt } from './lesson.prompt';
import type { LessonPreview } from './lesson.types';
import { generatedLessonSchema } from './lesson.validation';

export interface ILessonService {
  previewLesson(topic: string): Promise<LessonPreview>;
}

export class LessonService implements ILessonService {
  constructor(
    private readonly searchProvider: ISearchProvider,
    private readonly llmProvider: ILLMProvider,
  ) {}

  async previewLesson(topic: string): Promise<LessonPreview> {
    const sources = await this.searchProvider.search(topic);
    if (sources.length === 0) {
      throw new ExternalServiceError('Search', `no sources were found for "${topic}"`);
    }
    const lesson = await generateStructured(
      this.llmProvider,
      buildLessonPrompt(topic, sources),
      generatedLessonSchema,
    );
    return {
      title: topic,
      ...lesson,
      sources: sources.map(({ title, url }) => ({ title, url })),
    };
  }
}
