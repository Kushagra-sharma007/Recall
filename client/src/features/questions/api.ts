import { apiClient } from '@/lib/api-client';

import type { EditQuestionRequest, QuestionDetail, StarRequest } from './types';

export async function getStarredQuestions(): Promise<QuestionDetail[]> {
  const response = await apiClient.get<QuestionDetail[]>('/questions/starred');
  return response.data;
}

export async function getTopicQuestions(topicId: string): Promise<QuestionDetail[]> {
  const response = await apiClient.get<QuestionDetail[]>(`/questions/topics/${topicId}`);
  return response.data;
}

export async function changeStar({ questionId, isStarred }: StarRequest): Promise<void> {
  const path = `/questions/${questionId}/star`;
  await (isStarred ? apiClient.post(path) : apiClient.delete(path));
}

export async function editQuestion({ questionId, content }: EditQuestionRequest): Promise<void> {
  await apiClient.patch(`/questions/${questionId}`, content);
}

export async function deleteQuestion(questionId: string): Promise<void> {
  await apiClient.delete(`/questions/${questionId}`);
}
