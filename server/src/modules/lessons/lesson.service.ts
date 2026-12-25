import { LESSON_TIME_LIMIT_MS } from '../../common/constants/ai';
import { ExternalServiceError, ValidationError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { buildLessonPrompt } from './lesson.prompt';
import type { LessonPreview } from './lesson.types';
import { type GeneratedLesson, lessonAnswerSchema, sourceUrlSchema } from './lesson.validation';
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
    const lesson = await this.generateLesson(topic, sources);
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

  private async generateLesson(
    topic: string,
    sources: readonly SearchResult[],
  ): Promise<GeneratedLesson> {
    const answer = await generateStructured(
      this.llmProvider,
      buildLessonPrompt(topic, sources),
      lessonAnswerSchema,
    );
    if ('isLearningTopic' in answer) {
      throw new ValidationError(
        'This is not a learning topic. Pick something you want to learn and remember, like "Generative AI" or "How black holes form".',
      );
    }
    return answer;
  }
}
