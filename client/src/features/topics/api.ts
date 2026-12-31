import { apiClient } from '@/lib/api-client';

import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  ExistingTopicCheck,
  TargetDateCheck,
  TopicAnalysis,
  TopicDetail,
  TopicSummary,
  UpdateTopicRequest,
} from './types';

export async function checkExistingTopic(
  request: AnalyzeTopicRequest,
): Promise<ExistingTopicCheck> {
  const response = await apiClient.post<ExistingTopicCheck>('/topics/existing', request);
  return response.data;
}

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

export async function getTopics(): Promise<TopicSummary[]> {
  const response = await apiClient.get<TopicSummary[]>('/topics');
  return response.data;
}

export async function getTopic(topicId: string): Promise<TopicDetail> {
  const response = await apiClient.get<TopicDetail>(`/topics/${topicId}`);
  return response.data;
}

export async function updateTopic(topicId: string, request: UpdateTopicRequest): Promise<void> {
  await apiClient.patch(`/topics/${topicId}`, request);
}

export async function makePlan(topicId: string): Promise<void> {
  await apiClient.post(`/topics/${topicId}/plan`);
}

export async function openNextDay(topicId: string): Promise<void> {
  await apiClient.post(`/topics/${topicId}/next-day`);
}

export async function deleteTopic(topicId: string): Promise<void> {
  await apiClient.delete(`/topics/${topicId}`);
}
