import type { ISearchProvider, SearchResult } from './search-provider';

/** For development without a search key or internet: the page the sample lesson is about. */
export class MockSearchProvider implements ISearchProvider {
  readonly name = 'Mock search';

  search(): Promise<SearchResult[]> {
    return Promise.resolve([
      {
        title: 'Spaced repetition (sample source)',
        url: 'https://en.wikipedia.org/wiki/Spaced_repetition',
        content: 'Reviews with growing gaps between them keep knowledge for a long time.',
      },
    ]);
  }
}
