import { z } from 'zod';

import { SEARCH_MAX_RESULTS, SEARCH_TIMEOUT_MS } from '../../common/constants/ai';
import { requestJson } from '../request-json';
import type { ISearchProvider, SearchResult } from './search-provider';

const TAVILY_SEARCH_URL = 'https://api.tavily.com/search';

const tavilyResponseSchema = z.object({
  results: z.array(z.object({ title: z.string(), url: z.string(), content: z.string() })),
});

export class TavilySearchProvider implements ISearchProvider {
  readonly name = 'Tavily';

  constructor(private readonly apiKey: string) {}

  async search(query: string): Promise<SearchResult[]> {
    const { results } = await requestJson({
      provider: this.name,
      url: TAVILY_SEARCH_URL,
      init: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({ query, max_results: SEARCH_MAX_RESULTS, search_depth: 'basic' }),
        signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
      },
      schema: tavilyResponseSchema,
    });
    return results;
  }
}
