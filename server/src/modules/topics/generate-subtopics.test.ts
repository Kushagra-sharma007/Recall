import { ERROR_CODE } from '../../common/constants/error-codes';
import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ILLMProvider } from '../../infrastructure/llm/llm-provider';
import type { SearchResult } from '../../infrastructure/search/search-provider';
import { generateSubtopics } from './generate-subtopics';

const SOURCES: SearchResult[] = [
  {
    title: 'Generative AI',
    url: 'https://example.com/genai',
    content: 'Generative AI creates new content.',
  },
];

const SUBTOPICS = [
  { title: 'What is Generative AI', minutes: 15 },
  { title: 'How LLMs work', minutes: 20 },
];

function createLlm(answer: unknown): ILLMProvider {
  return { generateJson: () => Promise.resolve(answer) };
}

describe('generateSubtopics', () => {
  it('returns the subtopics in the order the AI gave them', async () => {
    const llm = createLlm({ subtopics: SUBTOPICS });

    await expect(generateSubtopics(llm, 'Generative AI', SOURCES)).resolves.toEqual(SUBTOPICS);
  });

  it('refuses a topic that the AI says is not for learning', async () => {
    const llm = createLlm({ isLearningTopic: false });

    await expect(generateSubtopics(llm, 'give me a funny joke', SOURCES)).rejects.toMatchObject({
      code: ERROR_CODE.NOT_LEARNING_TOPIC,
    });
  });

  it.each([
    ['no subtopics', []],
    ['a subtopic that is too long', [{ title: 'How LLMs work', minutes: 120 }]],
    ['minutes that are not a whole number', [{ title: 'How LLMs work', minutes: 7.5 }]],
    ['an empty title', [{ title: ' ', minutes: 10 }]],
  ])('does not accept %s', async (_problem, subtopics) => {
    const llm = createLlm({ subtopics });

    await expect(generateSubtopics(llm, 'Generative AI', SOURCES)).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });
});
