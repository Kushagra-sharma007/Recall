import { normalizeInput } from '../../common/utils/normalize-input';
import { parseLink } from './link';
import type { Topic } from './topic.repository';

/** Says whether this topic was started from the same words or the same link. */
export function isSameTopic(
  { title, sourceUrl }: Pick<Topic, 'title' | 'sourceUrl'>,
  input: string,
): boolean {
  const link = parseLink(input);
  return link ? link.href === sourceUrl : normalizeInput(title) === normalizeInput(input);
}
