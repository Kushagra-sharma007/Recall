import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { TOPICS_QUERY_KEY } from '@/features/topics/hooks/use-topics';
import type { ApiError } from '@/lib/api-error';
import { clearDraft } from '@/lib/draft-storage';

import { submitBrainDump } from '../api';
import type { BrainDumpResult, LessonDetail, SubmitBrainDumpRequest } from '../types';
import { LESSONS_QUERY_KEY } from './use-lesson';

export function useSubmitBrainDump(
  lessonId: string,
): UseMutationResult<BrainDumpResult, ApiError, SubmitBrainDumpRequest> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<BrainDumpResult, ApiError, SubmitBrainDumpRequest>({
    mutationFn: (request) => submitBrainDump(lessonId, request),
    onSuccess: (brainDump) => {
      clearDraft(lessonId);
      queryClient.setQueriesData<LessonDetail>({ queryKey: LESSONS_QUERY_KEY }, (lesson) =>
        lesson?.lessonId === lessonId ? { ...lesson, brainDump } : lesson,
      );
      // The day is completed now, so the plan has to be loaded again.
      void queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
    },
    onError: logoutOnUnauthorized,
  });
}
