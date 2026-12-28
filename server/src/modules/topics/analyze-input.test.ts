import { ERROR_CODE } from '../../common/constants/error-codes';
import { INPUT_TYPE } from '../../common/constants/topics';
import type { ExtractedContent } from '../../infrastructure/extractors/content-extractor';
import { createFakeExtractors } from '../../testing/fake-content-extractor';
import { analyzeInput } from './analyze-input';

const LINK = 'https://example.com/docker';
const TEXT = 'A container is a running copy of an image. '.repeat(50);
const AI_ANSWER = { sections: [{ number: 1, title: 'Containers', minutes: 10 }] };

function analyzeLink(content?: ExtractedContent) {
  const dependencies = {
    searchProvider: { name: 'Unused search', search: () => Promise.resolve([]) },
    llmProvider: { generateJson: () => Promise.resolve(AI_ANSWER) },
    contentExtractors: createFakeExtractors(content),
  };
  return analyzeInput(dependencies, LINK);
}

describe('analyzeInput with a link', () => {
  it('uses the title and the sections of the page', async () => {
    await expect(
      analyzeLink({ title: 'Docker basics', blocks: [{ text: TEXT }] }),
    ).resolves.toEqual({
      title: 'Docker basics',
      inputType: INPUT_TYPE.ARTICLE_LINK,
      sourceUrl: LINK,
      subtopics: [{ title: 'Containers', minutes: 10 }],
      sections: [{ title: 'Containers', text: TEXT }],
    });
  });

  it.each([
    ['cannot be opened', undefined],
    ['has almost no text', { title: 'Log in', blocks: [{ text: 'Please log in' }] }],
  ])('asks for a topic when the page %s', async (_case, content) => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);

    await expect(analyzeLink(content)).rejects.toMatchObject({
      code: ERROR_CODE.LINK_NOT_READABLE,
    });
  });
});
