import { lookup } from 'node:dns/promises';

import { ExternalServiceError } from '../../common/errors/http-errors';
import { ArticleExtractor } from './article-extractor';

jest.mock('node:dns/promises');

const PARAGRAPH = 'A container is a running copy of an image, with its own files. '
  .repeat(10)
  .trim();
const PAGE = `<html><head><title>Docker basics</title></head><body>
  <nav><a href="/">Home</a></nav>
  <article><h1>Docker basics</h1><p>${PARAGRAPH}</p>
  <h2>Images</h2><p>${PARAGRAPH}</p><ul><li><p>One point</p></li></ul></article>
</body></html>`;
const HTML = { 'content-type': 'text/html; charset=utf-8' };

function resolveTo(address: string): void {
  jest.mocked(lookup as (name: string) => Promise<unknown>).mockResolvedValue([{ address }]);
}

function extract(link = 'https://example.com/docker') {
  return new ArticleExtractor().extract(new URL(link));
}

describe('ArticleExtractor', () => {
  beforeEach(() => {
    resolveTo('93.184.216.34');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reads the title and the text with its headings, without the menu', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response(PAGE, { headers: HTML }));

    await expect(extract()).resolves.toEqual({
      title: 'Docker basics',
      blocks: [{ text: PARAGRAPH }, { heading: 'Images', text: PARAGRAPH }, { text: 'One point' }],
    });
  });

  it.each([
    ['this computer', '127.0.0.1'],
    ['a private network', '192.168.1.10'],
    ['this computer over IPv6', '::1'],
    ['a private address written as IPv6', '::ffff:10.0.0.1'],
  ])('does not open a link to %s', async (_case, address) => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    resolveTo(address);

    await expect(extract()).rejects.toBeInstanceOf(ExternalServiceError);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('checks the address again after a redirect', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockImplementation(() => {
      resolveTo('127.0.0.1');
      return Promise.resolve(
        new Response(null, { status: 302, headers: { location: 'http://inside.example' } }),
      );
    });

    await expect(extract()).rejects.toBeInstanceOf(ExternalServiceError);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['needs a login', new Response(PAGE, { status: 403, headers: HTML })],
    ['is a PDF', new Response('%PDF', { headers: { 'content-type': 'application/pdf' } })],
    ['is empty', new Response('<html></html>', { headers: HTML })],
  ])('cannot read a page that %s', async (_case, response) => {
    jest.spyOn(global, 'fetch').mockResolvedValue(response);

    await expect(extract()).rejects.toBeInstanceOf(ExternalServiceError);
  });

  it('stops after too many redirects', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockImplementation(() =>
        Promise.resolve(new Response(null, { status: 301, headers: { location: '/again' } })),
      );

    await expect(extract()).rejects.toBeInstanceOf(ExternalServiceError);
  });
});
