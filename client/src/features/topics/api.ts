import { apiClient } from '@/lib/api-client';

import type { AnalyzeTopicRequest, CreatedTopic, CreateTopicRequest, TopicAnalysis } from './types';

export async function analyzeTopic(request: AnalyzeTopicRequest): Promise<TopicAnalysis> {
  const response = await apiClient.post<TopicAnalysis>('/topics/analyze', request);
  return response.data;
}

export async function createTopic(request: CreateTopicRequest): Promise<CreatedTopic> {
  const response = await apiClient.post<CreatedTopic>('/topics', request);
  return response.data;
}
