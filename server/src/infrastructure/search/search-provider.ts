export interface SearchResult {
  title: string;
  url: string;
  content: string;
}

export interface ISearchProvider {
  search(query: string): Promise<SearchResult[]>;
}
