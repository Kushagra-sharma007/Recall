import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { LessonService } from './lesson.service';

const SOURCE: SearchResult = {
  title: 'Generative AI',
  url: 'https://example.com/genai',
  content: 'Generative AI creates new content.',
};

const GENERATED_LESSON = {
  overview: 'AI that creates new text, images or code.',
  keyPoints: [
    'GenAI creates new content',
    'LLMs predict the next word',
    'Training and inference differ',
  ],
  example: 'Phone autocomplete, at a much larger scale.',
  commonMistakes: ['AI understands like humans'],
};

class FakeSearchProvider implements ISearchProvider {
  readonly name = 'Fake search';

  constructor(private readonly results: SearchResult[]) {}

  search(): Promise<SearchResult[]> {
    return Promise.resolve(this.results);
  }
}

class FakeLlmProvider implements ILLMProvider {
  lastPrompt = '';

  generateJson(prompt: string): Promise<unknown> {
    this.lastPrompt = prompt;
    return Promise.resolve(GENERATED_LESSON);
  }
}

describe('LessonService.previewLesson', () => {
  it('returns the generated lesson with the topic as title and the source links', async () => {
    const service = new LessonService(new FakeSearchProvider([SOURCE]), new FakeLlmProvider());

    await expect(service.previewLesson('Generative AI')).resolves.toEqual({
      title: 'Generative AI',
      ...GENERATED_LESSON,
      sources: [{ title: SOURCE.title, url: SOURCE.url }],
    });
  });

  it('puts the source content into the prompt', async () => {
    const llm = new FakeLlmProvider();
    const service = new LessonService(new FakeSearchProvider([SOURCE]), llm);

    await service.previewLesson('Generative AI');

    expect(llm.lastPrompt).toContain(SOURCE.content);
  });

  it('throws an ExternalServiceError when no sources are found', async () => {
    const service = new LessonService(new FakeSearchProvider([]), new FakeLlmProvider());

    await expect(service.previewLesson('xyz')).rejects.toBeInstanceOf(ExternalServiceError);
  });
});
