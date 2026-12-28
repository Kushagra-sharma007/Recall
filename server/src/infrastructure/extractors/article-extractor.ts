import { Readability } from '@mozilla/readability';
import { JSDOM, VirtualConsole } from 'jsdom';
import { z } from 'zod';

import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ContentBlock, ExtractedContent, IContentExtractor } from './content-extractor';
import { fetchPage, type WebPage } from './fetch-page';

const HEADINGS = 'h1, h2, h3, h4';
const TEXT_BLOCKS = 'p, li, pre, blockquote, td, dd, dt';
const BLOCKS = `${HEADINGS}, ${TEXT_BLOCKS}`;

const articleSchema = z.object({
  title: z.string().trim().default(''),
  content: z.string().min(1),
});

export class ArticleExtractor implements IContentExtractor {
  async extract(url: URL): Promise<ExtractedContent> {
    const page = await fetchPage(url);
    const { title, content } = readArticle(page);
    return { title: title || url.hostname, blocks: listBlocks(content) };
  }
}

/** Keeps the article and leaves out menus, ads and comments. Scripts of the page never run. */
function readArticle({ url, contentType, body }: WebPage): z.infer<typeof articleSchema> {
  const { window } = new JSDOM(body, { url, contentType, virtualConsole: new VirtualConsole() });
  const article = articleSchema.safeParse(new Readability(window.document).parse());
  if (!article.success) {
    throw new ExternalServiceError('Link', 'the page has no article');
  }
  return article.data;
}

function listBlocks(html: string): ContentBlock[] {
  const { document } = new JSDOM(html).window;
  const blocks: ContentBlock[] = [];
  let heading: string | undefined;
  for (const element of document.querySelectorAll(BLOCKS)) {
    const text = cleanText(element.textContent);
    if (element.matches(HEADINGS)) {
      heading = text || heading;
    } else if (text !== '' && !isInsideOtherBlock(element)) {
      blocks.push({ heading, text });
      heading = undefined;
    }
  }
  return blocks;
}

/** The text of a paragraph in a list item is already part of the list item. */
function isInsideOtherBlock(element: Element): boolean {
  return Boolean(element.parentElement?.closest(TEXT_BLOCKS));
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
