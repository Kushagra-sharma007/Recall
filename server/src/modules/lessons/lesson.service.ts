import { LESSON_TIME_LIMIT_MS } from '../../common/constants/ai';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { buildLessonPrompt } from './lesson.prompt';
import type { LessonPreview } from './lesson.types';
import { generatedLessonSchema, sourceUrlSchema } from './lesson.validation';
import { NoSourcesFoundError } from './no-sources-found-error';

export interface ILessonService {
  previewLesson(topic: string): Promise<LessonPreview>;
}

export class LessonService implements ILessonService {
  constructor(
    private readonly searchProvider: ISearchProvider,
    private readonly llmProvider: ILLMProvider,
  ) {}

  previewLesson(topic: string): Promise<LessonPreview> {
    return withTimeLimit(
      this.createPreview(topic),
      LESSON_TIME_LIMIT_MS,
      new ExternalServiceError('Lesson', 'this is taking too long, please try again'),
    );
  }

  private async createPreview(topic: string): Promise<LessonPreview> {
    const sources = await this.findSources(topic);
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

  private async findSources(topic: string): Promise<SearchResult[]> {
    const results = await this.searchProvider.search(topic);
    const sources = results.filter(({ url }) => sourceUrlSchema.safeParse(url).success);
    if (sources.length === 0) {
      throw new NoSourcesFoundError(topic);
    }
    return sources;
  }
}
