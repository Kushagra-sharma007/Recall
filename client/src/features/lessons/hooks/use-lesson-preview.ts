import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { previewLesson } from '../api';
import type { LessonPreview, LessonPreviewRequest } from '../types';

export function useLessonPreview(): UseMutationResult<
  LessonPreview,
  ApiError,
  LessonPreviewRequest
> {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<LessonPreview, ApiError, LessonPreviewRequest>({
    mutationFn: previewLesson,
    onError: logoutOnUnauthorized,
  });
}
