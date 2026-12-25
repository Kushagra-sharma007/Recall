import { z } from 'zod';

import {
  SEARCH_MAX_RESULTS,
  SEARCH_TIMEOUT_MS,
  SOURCE_MAX_CHARACTERS,
} from '../../common/constants/ai';
import { requestJson } from '../request-json';
import type { ISearchProvider, SearchResult } from './search-provider';

const WIKIPEDIA_API_URL = 'https://en.wikipedia.org/w/api.php';
/** Wikipedia asks every client for a name and a way to contact it. */
const USER_AGENT = 'recall-learning-app/1.0 (https://github.com/Kushagra-sharma007/Recall)';

const wikipediaResponseSchema = z.object({
  // Wikipedia leaves "query" out when nothing matches.
  query: z
    .object({
      pages: z.array(
        z.object({
          index: z.number(),
          title: z.string(),
          fullurl: z.string(),
          extract: z.string().default(''),
        }),
      ),
    })
    .default({ pages: [] }),
});

/** The last search fallback: it needs no API key. */
export class WikipediaSearchProvider implements ISearchProvider {
  readonly name = 'Wikipedia';

  async search(query: string): Promise<SearchResult[]> {
    const response = await requestJson({
      provider: this.name,
      url: buildSearchUrl(query),
      init: {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
      },
      schema: wikipediaResponseSchema,
    });
    return response.query.pages
      .filter(({ extract }) => extract !== '')
      .sort((first, second) => first.index - second.index)
      .map(({ title, fullurl, extract }) => ({ title, url: fullurl, content: extract }));
  }
}

function buildSearchUrl(query: string): string {
  const parameters = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: String(SEARCH_MAX_RESULTS),
    prop: 'extracts|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    exlimit: String(SEARCH_MAX_RESULTS),
    exchars: String(SOURCE_MAX_CHARACTERS),
  });
  return `${WIKIPEDIA_API_URL}?${parameters.toString()}`;
}
