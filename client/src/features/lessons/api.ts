import { apiClient } from '@/lib/api-client';

import type { LessonDetail, OpenLessonRequest } from './types';

export async function openLesson(request: OpenLessonRequest): Promise<LessonDetail> {
  const response = await apiClient.post<LessonDetail>('/lessons', request);
  return response.data;
}
