import { ExternalServiceError } from '../../common/errors/http-errors';
import { ArticleExtractor } from './article-extractor';
import { fetchPage } from './fetch-page';

jest.mock('./fetch-page');

const PARAGRAPH = 'A container is a running copy of an image, with its own files. '
  .repeat(10)
  .trim();
const PAGE = `<html><head><title>Docker basics</title></head><body>
  <nav><a href="/">Home</a></nav>
  <article><h1>Docker basics</h1><p>${PARAGRAPH}</p>
  <h2>Images</h2><p>${PARAGRAPH}</p><ul><li><p>One point</p></li></ul></article>
</body></html>`;
const LINK = 'https://example.com/docker';

function mockPage(html: string): void {
  jest.mocked(fetchPage).mockResolvedValue({
    url: LINK,
    contentType: 'text/html; charset=utf-8',
    body: Buffer.from(html),
  });
}

describe('ArticleExtractor', () => {
  it('reads the title and the text with its headings, without the menu', async () => {
    mockPage(PAGE);

    await expect(new ArticleExtractor().extract(new URL(LINK))).resolves.toEqual({
      title: 'Docker basics',
      blocks: [{ text: PARAGRAPH }, { heading: 'Images', text: PARAGRAPH }, { text: 'One point' }],
    });
  });

  it('leaves out the lists of references, but not what comes after them', async () => {
    const references = `<h2>References</h2><h3>Books</h3><p>${PARAGRAPH}</p>`;
    mockPage(PAGE.replace('<h2>Images', `${references}<h2>Images`));

    const { blocks } = await new ArticleExtractor().extract(new URL(LINK));

    expect(blocks).toEqual([
      { text: PARAGRAPH },
      { heading: 'Images', text: PARAGRAPH },
      { text: 'One point' },
    ]);
  });

  it('reads a page that stays hidden until its script runs', async () => {
    mockPage(PAGE.replace('<body>', '<body><div style="visibility:hidden">'));

    await expect(new ArticleExtractor().extract(new URL(LINK))).resolves.toMatchObject({
      title: 'Docker basics',
    });
  });

  it('cannot read a page without an article', async () => {
    mockPage('<html></html>');

    await expect(new ArticleExtractor().extract(new URL(LINK))).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });
});
