/** A paragraph of a page or video, in reading order. */
export interface ContentBlock {
  /** Present when a new part starts here: a heading of a page or a chapter of a video. */
  readonly heading?: string;
  readonly text: string;
}

export interface ExtractedContent {
  readonly title: string;
  readonly blocks: readonly ContentBlock[];
}

export interface IContentExtractor {
  /** Reads what a link is about. A link that cannot be read is an ExternalServiceError. */
  extract(url: URL): Promise<ExtractedContent>;
}
