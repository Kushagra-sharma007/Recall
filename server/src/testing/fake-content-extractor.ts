import type { LinkInputType } from '../common/constants/topics';
import { ExternalServiceError } from '../common/errors/http-errors';
import type {
  ExtractedContent,
  IContentExtractor,
} from '../infrastructure/extractors/content-extractor';

/** Extractors that read the given content from every link. Without it no link can be read. */
export function createFakeExtractors(
  content?: ExtractedContent,
): Record<LinkInputType, IContentExtractor> {
  const extractor: IContentExtractor = {
    extract: () =>
      content
        ? Promise.resolve(content)
        : Promise.reject(new ExternalServiceError('Link', 'status 403')),
  };
  return { ARTICLE_LINK: extractor, YOUTUBE_LINK: extractor };
}
