import { Readability } from '@mozilla/readability';
import { JSDOM, VirtualConsole } from 'jsdom';
import { z } from 'zod';

import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ContentBlock, ExtractedContent, IContentExtractor } from './content-extractor';
import { fetchPage, type WebPage } from './fetch-page';
import { removeSiteName } from './remove-site-name';

const HEADINGS = 'h1, h2, h3, h4';
const TEXT_BLOCKS = 'p, li, pre, blockquote, td, dd, dt';
const BLOCKS = `${HEADINGS}, ${TEXT_BLOCKS}`;
/** Lists of books and links at the end of a page (Wikipedia). There is nothing to study in them. */
const REFERENCE_HEADINGS = new Set([
  'bibliography',
  'citations',
  'external links',
  'footnotes',
  'further reading',
  'notes',
  'references',
  'see also',
  'sources',
  'works cited',
]);

const articleSchema = z.object({
  title: z.string().trim().default(''),
  content: z.string().min(1),
  siteName: z.string().nullish(),
});

export class ArticleExtractor implements IContentExtractor {
  async extract(url: URL): Promise<ExtractedContent> {
    const page = await fetchPage(url);
    const { title, content, siteName } = readArticle(page);
    const articleTitle = removeSiteName(title, { siteName: siteName ?? '', url });
    return { title: articleTitle || url.hostname, blocks: listBlocks(content) };
  }
}

/** Keeps the article and leaves out menus, ads and comments. Scripts of the page never run. */
function readArticle({ url, contentType, body }: WebPage): z.infer<typeof articleSchema> {
  const { window } = new JSDOM(body, { url, contentType, virtualConsole: new VirtualConsole() });
  showHiddenPage(window.document);
  const article = articleSchema.safeParse(new Readability(window.document).parse());
  if (!article.success) {
    throw new ExternalServiceError('Link', 'the page has no article');
  }
  return article.data;
}

/** Some websites (GeeksforGeeks) hide the page until their script runs, and we never run it. */
function showHiddenPage(document: Document): void {
  for (const element of document.querySelectorAll<HTMLElement>('[style*="visibility"]')) {
    element.style.removeProperty('visibility');
  }
}

function listBlocks(html: string): ContentBlock[] {
  const { document } = new JSDOM(html).window;
  const blocks: ContentBlock[] = [];
  let heading: string | undefined;
  let referenceHeading: Element | undefined;
  for (const element of document.querySelectorAll(BLOCKS)) {
    const text = cleanText(element.textContent);
    if (element.matches(HEADINGS)) {
      heading = text || heading;
      referenceHeading = findReferenceHeading(element, referenceHeading);
    } else if (referenceHeading) {
      continue;
    } else if (text !== '' && !isInsideOtherBlock(element)) {
      blocks.push({ heading, text });
      heading = undefined;
    }
  }
  return blocks;
}

/** The list of references goes on until a heading of the same or a higher level. */
function findReferenceHeading(heading: Element, current: Element | undefined): Element | undefined {
  // H2 comes before H3 in the alphabet too.
  if (current && heading.tagName > current.tagName) {
    return current;
  }
  return REFERENCE_HEADINGS.has(cleanText(heading.textContent).toLowerCase()) ? heading : undefined;
}

/** The text of a paragraph in a list item is already part of the list item. */
function isInsideOtherBlock(element: Element): boolean {
  return Boolean(element.parentElement?.closest(TEXT_BLOCKS));
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
