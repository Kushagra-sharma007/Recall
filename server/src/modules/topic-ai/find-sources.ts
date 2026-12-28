import type { ISearchProvider, SearchResult } from '../../infrastructure/search/search-provider';
import { NoSourcesFoundError } from './no-sources-found-error';
import { sourceUrlSchema } from './topic-ai.validation';

/** Searches for the topic and keeps the sources the learner can open. */
export async function findSources(
  searchProvider: ISearchProvider,
  topic: string,
): Promise<SearchResult[]> {
  const results = await searchProvider.search(topic);
  const sources = results.filter(({ url }) => sourceUrlSchema.safeParse(url).success);
  if (sources.length === 0) {
    throw new NoSourcesFoundError(topic);
  }
  return sources;
}
