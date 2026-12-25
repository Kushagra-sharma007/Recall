import { apiClient } from '@/lib/api-client';

import type { LessonPreview, LessonPreviewRequest } from './types';

export async function previewLesson(request: LessonPreviewRequest): Promise<LessonPreview> {
  const response = await apiClient.post<LessonPreview>('/lessons/preview', request);
  return response.data;
}
