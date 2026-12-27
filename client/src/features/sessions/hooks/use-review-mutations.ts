import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { LESSONS_QUERY_KEY } from '@/features/lessons/hooks/use-lesson';
import type { ApiError } from '@/lib/api-error';
import { clearDraft } from '@/lib/draft-storage';

import { answerMcq, submitAnswers } from '../api';
import type {
  AnswerMcqRequest,
  ReviewResult,
  SubmitAnswersRequest,
  SubmitAnswersResult,
} from '../types';

export function useAnswerMcq(): UseMutationResult<ReviewResult, ApiError, AnswerMcqRequest> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<ReviewResult, ApiError, AnswerMcqRequest>({
    mutationFn: answerMcq,
    onSuccess: () => {
      // The result of a lesson shows the review date of every question.
      void queryClient.invalidateQueries({ queryKey: LESSONS_QUERY_KEY });
    },
    onError: logoutOnUnauthorized,
  });
}

export function useSubmitAnswers(): UseMutationResult<
  SubmitAnswersResult,
  ApiError,
  SubmitAnswersRequest
> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<SubmitAnswersResult, ApiError, SubmitAnswersRequest>({
    mutationFn: submitAnswers,
    onSuccess: (_result, { answers }) => {
      for (const { questionId } of answers) {
        clearDraft(questionId);
      }
      void queryClient.invalidateQueries({ queryKey: LESSONS_QUERY_KEY });
    },
    onError: logoutOnUnauthorized,
  });
}
