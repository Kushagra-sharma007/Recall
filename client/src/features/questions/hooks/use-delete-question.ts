import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { LESSONS_QUERY_KEY } from '@/features/lessons/hooks/use-lesson';
import type { ApiError } from '@/lib/api-error';

import { deleteQuestion } from '../api';
import { QUESTIONS_QUERY_KEY } from './use-starred-questions';

export function useDeleteQuestion(): UseMutationResult<void, ApiError, string> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation({
    mutationFn: deleteQuestion,
    onSuccess: async () => {
      // The result of a lesson shows the review date of every question.
      void queryClient.invalidateQueries({ queryKey: LESSONS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
    },
    onError: logoutOnUnauthorized,
  });
}
