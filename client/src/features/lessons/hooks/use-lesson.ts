import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { openLesson } from '../api';
import type { LessonDetail, OpenLessonRequest } from '../types';

export const LESSONS_QUERY_KEY = ['lessons'] as const;

export function useLesson(request: OpenLessonRequest): UseQueryResult<LessonDetail, ApiError> {
  const query = useQuery<LessonDetail, ApiError>({
    queryKey: [...LESSONS_QUERY_KEY, request.topicId, request.dayNumber],
    queryFn: () => openLesson(request),
    // A saved lesson never changes, and an automatic retry would use the AI again.
    staleTime: Infinity,
    retry: false,
  });
  useLogoutOnQueryError(query.error);

  return query;
}
