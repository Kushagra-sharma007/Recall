import { LESSON_TIME_LIMIT_MS } from '../../common/constants/ai';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import { generateStructured } from '../../infrastructure/llm/generate-structured';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { findSources } from './find-sources';
import { buildLessonPrompt } from './lesson.prompt';
import type { LessonPreview } from './lesson.types';
import { type GeneratedLesson, lessonAnswerSchema } from './lesson.validation';
import { NotLearningTopicError } from './not-learning-topic-error';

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
    const sources = await findSources(this.searchProvider, topic);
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
      throw new NotLearningTopicError();
    }
    return answer;
  }
}
