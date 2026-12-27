import { apiClient } from '@/lib/api-client';

import type {
  AnswerMcqRequest,
  ReviewResult,
  SubmitAnswersRequest,
  SubmitAnswersResult,
  TodaySession,
} from './types';

export async function getTodaySession(): Promise<TodaySession> {
  const response = await apiClient.get<TodaySession>('/sessions/today');
  return response.data;
}

export async function answerMcq(request: AnswerMcqRequest): Promise<ReviewResult> {
  const response = await apiClient.post<ReviewResult>('/reviews/mcq', request);
  return response.data;
}

export async function submitAnswers(request: SubmitAnswersRequest): Promise<SubmitAnswersResult> {
  const response = await apiClient.post<SubmitAnswersResult>('/reviews/submit', request);
  return response.data;
}
