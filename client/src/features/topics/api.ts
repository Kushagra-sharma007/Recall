import { apiClient } from '@/lib/api-client';

import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  TargetDateCheck,
  TopicAnalysis,
} from './types';

export async function analyzeTopic(request: AnalyzeTopicRequest): Promise<TopicAnalysis> {
  const response = await apiClient.post<TopicAnalysis>('/topics/analyze', request);
  return response.data;
}

export async function checkTargetDate(request: CheckTargetDateRequest): Promise<TargetDateCheck> {
  const response = await apiClient.post<TargetDateCheck>('/topics/target-date', request);
  return response.data;
}

export async function createTopic(request: CreateTopicRequest): Promise<CreatedTopic> {
  const response = await apiClient.post<CreatedTopic>('/topics', request);
  return response.data;
}
