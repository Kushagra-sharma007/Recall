import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { REVISIT_OPTION } from '@/constants/questions';
import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import { LESSONS_QUERY_KEY } from '@/features/lessons/hooks/use-lesson';
import type { ApiError } from '@/lib/api-error';

import { changeReviewDate } from '../api';
import type {
  ChangedReviewDate,
  ChangeReviewDateRequest,
  ReviewResult,
  RevisitOption,
} from '../types';

interface ReviewDateState {
  option: RevisitOption;
  date: string;
  error: ApiError | null;
  /** Only a custom date needs the date. */
  changeDate: (option: RevisitOption, date?: string) => void;
}

/** The next review date of an answered question. A new choice is saved at once. */
export function useReviewDate({ questionId, recommendedDate }: ReviewResult): ReviewDateState {
  const [saved, setSaved] = useState<{ option: RevisitOption; date: string }>({
    option: REVISIT_OPTION.RECOMMENDED,
    date: recommendedDate,
  });
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();
  const { mutate, variables, isPending, error } = useMutation<
    ChangedReviewDate,
    ApiError,
    ChangeReviewDateRequest
  >({
    mutationFn: changeReviewDate,
    // Quick clicks are saved one after the other, so the last one counts.
    scope: { id: questionId },
    onSuccess: ({ nextReviewDate }, { option }) => {
      setSaved({ option, date: nextReviewDate });
      // The result of a lesson shows the review date of every question.
      void queryClient.invalidateQueries({ queryKey: LESSONS_QUERY_KEY });
    },
    onError: logoutOnUnauthorized,
  });

  return {
    option: isPending ? variables.option : saved.option,
    date: saved.date,
    error,
    changeDate(option, date) {
      mutate({ questionId, option, date });
    },
  };
}
