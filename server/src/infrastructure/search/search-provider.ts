export interface SearchResult {
  title: string;
  url: string;
  content: string;
}

export interface ISearchProvider {
  /** Shown in error messages and stored with cached results. */
  readonly name: string;
  search(query: string): Promise<SearchResult[]>;
}
