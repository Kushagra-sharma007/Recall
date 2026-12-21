import { z } from 'zod';

import { AI_REQUEST_TIMEOUT_MS, SEARCH_MAX_RESULTS } from '../../common/constants/ai';
import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ISearchProvider, SearchResult } from './search-provider';

const TAVILY_SEARCH_URL = 'https://api.tavily.com/search';
const PROVIDER_NAME = 'Tavily';

const tavilyResponseSchema = z.object({
  results: z.array(z.object({ title: z.string(), url: z.string(), content: z.string() })),
});

export class TavilySearchProvider implements ISearchProvider {
  readonly name = PROVIDER_NAME;

  constructor(private readonly apiKey: string) {}

  async search(query: string): Promise<SearchResult[]> {
    const response = await this.sendSearchRequest(query);
    if (!response.ok) {
      throw new ExternalServiceError(PROVIDER_NAME, `status ${String(response.status)}`);
    }
    const parsed = tavilyResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new ExternalServiceError(PROVIDER_NAME, 'unexpected response shape');
    }
    return parsed.data.results.map(({ title, url, content }) => ({ title, url, content }));
  }

  private async sendSearchRequest(query: string): Promise<Response> {
    try {
      return await fetch(TAVILY_SEARCH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({ query, max_results: SEARCH_MAX_RESULTS, search_depth: 'basic' }),
        signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new ExternalServiceError(PROVIDER_NAME, describeNetworkError(error));
    }
  }
}

function describeNetworkError(error: unknown): string {
  return error instanceof Error ? error.message : 'network error';
}
