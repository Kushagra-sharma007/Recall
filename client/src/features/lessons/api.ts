import { apiClient } from '@/lib/api-client';

import type {
  BrainDumpResult,
  LessonDetail,
  OpenLessonRequest,
  SubmitBrainDumpRequest,
} from './types';

export async function openLesson(request: OpenLessonRequest): Promise<LessonDetail> {
  const response = await apiClient.post<LessonDetail>('/lessons', request);
  return response.data;
}

export async function submitBrainDump(
  lessonId: string,
  request: SubmitBrainDumpRequest,
): Promise<BrainDumpResult> {
  const response = await apiClient.post<BrainDumpResult>(
    `/lessons/${lessonId}/brain-dump`,
    request,
  );
  return response.data;
}
