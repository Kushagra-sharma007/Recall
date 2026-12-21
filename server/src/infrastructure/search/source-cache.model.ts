import { type InferSchemaType, model, Schema } from 'mongoose';

import { SOURCE_CACHE_TTL_SECONDS } from '../../common/constants/ai';

const cachedSourceSchema = new Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    content: { type: String, required: true },
  },
  { _id: false },
);

const sourceCacheSchema = new Schema({
  query: { type: String, required: true },
  provider: { type: String, required: true },
  results: { type: [cachedSourceSchema], default: [] },
  cachedAt: { type: Date, default: Date.now, expires: SOURCE_CACHE_TTL_SECONDS },
});

sourceCacheSchema.index({ query: 1, provider: 1 }, { unique: true });

export type SourceCacheRecord = InferSchemaType<typeof sourceCacheSchema>;

export const SourceCacheModel = model('SourceCache', sourceCacheSchema, 'sourceCache');
