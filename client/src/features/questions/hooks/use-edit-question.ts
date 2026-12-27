import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { editQuestion } from '../api';
import type { EditQuestionRequest } from '../types';
import { QUESTIONS_QUERY_KEY } from './use-starred-questions';

export function useEditQuestion(): UseMutationResult<void, ApiError, EditQuestionRequest> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation({
    mutationFn: editQuestion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY }),
    onError: logoutOnUnauthorized,
  });
}
