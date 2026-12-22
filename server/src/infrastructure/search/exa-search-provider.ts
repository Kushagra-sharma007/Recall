import { z } from 'zod';

import {
  SEARCH_MAX_RESULTS,
  SEARCH_TIMEOUT_MS,
  SOURCE_MAX_CHARACTERS,
} from '../../common/constants/ai';
import { requestJson } from '../request-json';
import type { ISearchProvider, SearchResult } from './search-provider';

const EXA_SEARCH_URL = 'https://api.exa.ai/search';

const exaResponseSchema = z.object({
  results: z.array(
    z.object({ title: z.string().nullish(), url: z.string(), text: z.string().default('') }),
  ),
});

export class ExaSearchProvider implements ISearchProvider {
  readonly name = 'Exa';

  constructor(private readonly apiKey: string) {}

  async search(query: string): Promise<SearchResult[]> {
    const { results } = await requestJson({
      provider: this.name,
      url: EXA_SEARCH_URL,
      init: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': this.apiKey },
        body: JSON.stringify({
          query,
          numResults: SEARCH_MAX_RESULTS,
          contents: { text: { maxCharacters: SOURCE_MAX_CHARACTERS } },
        }),
        signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
      },
      schema: exaResponseSchema,
    });
    return results
      .filter(({ text }) => text !== '')
      .map(({ title, url, text }) => ({ title: title ?? url, url, content: text }));
  }
}
