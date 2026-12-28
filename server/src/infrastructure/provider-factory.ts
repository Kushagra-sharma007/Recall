import type { Env } from '../config/env';
import type { LinkInputType } from '../common/constants/topics';
import { ArticleExtractor } from './extractors/article-extractor';
import type { IContentExtractor } from './extractors/content-extractor';
import { YouTubeTranscriptExtractor } from './extractors/youtube-transcript-extractor';
import { FallbackLLMProvider } from './llm/fallback-llm-provider';
import { GeminiProvider } from './llm/gemini-provider';
import { GroqProvider } from './llm/groq-provider';
import type { ILLMProvider } from './llm/llm-provider';
import { CachedSearchProvider } from './search/cached-search-provider';
import { ExaSearchProvider } from './search/exa-search-provider';
import { FallbackSearchProvider } from './search/fallback-search-provider';
import type { ISearchProvider } from './search/search-provider';
import type { ISourceCacheRepository } from './search/source-cache.repository';
import { TavilySearchProvider } from './search/tavily-search-provider';
import { WikipediaSearchProvider } from './search/wikipedia-search-provider';

export type ProviderSettings = Pick<
  Env,
  | 'GEMINI_API_KEY'
  | 'GEMINI_MODEL'
  | 'GROQ_API_KEY'
  | 'GROQ_MODEL'
  | 'TAVILY_API_KEY'
  | 'EXA_API_KEY'
>;

/** Decides which providers are used and in which order; a backup without a key is left out. */
export class ProviderFactory {
  constructor(
    private readonly settings: ProviderSettings,
    private readonly sourceCache: ISourceCacheRepository,
  ) {}

  createSearchProvider(): ISearchProvider {
    const { TAVILY_API_KEY, EXA_API_KEY } = this.settings;
    const providers: ISearchProvider[] = [new TavilySearchProvider(TAVILY_API_KEY)];
    if (EXA_API_KEY) {
      providers.push(new ExaSearchProvider(EXA_API_KEY));
    }
    providers.push(new WikipediaSearchProvider());
    return new FallbackSearchProvider(
      providers.map((provider) => new CachedSearchProvider(provider, this.sourceCache)),
    );
  }

  createContentExtractors(): Record<LinkInputType, IContentExtractor> {
    return {
      ARTICLE_LINK: new ArticleExtractor(),
      YOUTUBE_LINK: new YouTubeTranscriptExtractor(),
    };
  }

  createLLMProvider(): ILLMProvider {
    const { GEMINI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL } = this.settings;
    const providers: ILLMProvider[] = [
      new GeminiProvider({ apiKey: GEMINI_API_KEY, model: GEMINI_MODEL }),
    ];
    if (GROQ_API_KEY) {
      providers.push(new GroqProvider({ apiKey: GROQ_API_KEY, model: GROQ_MODEL }));
    }
    return new FallbackLLMProvider(providers);
  }
}
