import { ExternalServiceError, ValidationError } from '../../common/errors/http-errors';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { buildLessonPrompt } from './lesson.prompt';
import type { LessonPreview } from './lesson.types';
import { type GeneratedLesson, lessonAnswerSchema } from './lesson.validation';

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
    const lesson = await this.generateLesson(topic, sources);
    return {
      title: topic,
      ...lesson,
      sources: sources.map(({ title, url }) => ({ title, url })),
    };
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
