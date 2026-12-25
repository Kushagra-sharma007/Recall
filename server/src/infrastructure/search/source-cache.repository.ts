import { BaseRepository, type StoredRecord } from '../../common/repositories/base.repository';
import type { SearchResult } from './search-provider';
import { SourceCacheModel, type SourceCacheRecord } from './source-cache.model';

export interface CacheKey {
  query: string;
  provider: string;
}

export interface ISourceCacheRepository {
  /** Returns an empty array when nothing is cached for this query and provider. */
  getResults(key: CacheKey): Promise<SearchResult[]>;
  saveResults(key: CacheKey, results: SearchResult[]): Promise<void>;
}

const SOURCE_CACHE_ENTITY_NAME = 'Source cache';

export class SourceCacheRepository
  extends BaseRepository<SourceCacheRecord>
  implements ISourceCacheRepository
{
  constructor() {
    super(SourceCacheModel, SOURCE_CACHE_ENTITY_NAME);
  }

  async getResults(key: CacheKey): Promise<SearchResult[]> {
    const record = await this.model.findOne(key).lean<StoredRecord<SourceCacheRecord>>();
    if (record === null) {
      return [];
    }
    return record.results.map(({ title, url, content }) => ({ title, url, content }));
  }

  async saveResults(key: CacheKey, results: SearchResult[]): Promise<void> {
    await this.model.updateOne(key, { results, cachedAt: Date.now() }, { upsert: true });
  }
}
