import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getStarredQuestions } from '../api';
import type { QuestionDetail } from '../types';
import { type StarState, useStar } from './use-star';

export const QUESTIONS_QUERY_KEY = ['questions'] as const;
const STARRED_QUERY_KEY = [...QUESTIONS_QUERY_KEY, 'starred'] as const;

export function useStarredQuestions(): UseQueryResult<QuestionDetail[], ApiError> {
  const query = useQuery<QuestionDetail[], ApiError>({
    queryKey: STARRED_QUERY_KEY,
    queryFn: getStarredQuestions,
    // Reviews and stars change the list, so the page never opens with an old one.
    gcTime: 0,
  });
  useLogoutOnQueryError(query.error);

  return query;
}

/** A question without its star stays in the open list, so a wrong click can be undone. */
export function useStarInList(question: QuestionDetail): StarState {
  const queryClient = useQueryClient();

  return useStar(question, ({ questionId, isStarred }) => {
    queryClient.setQueriesData<QuestionDetail[]>({ queryKey: QUESTIONS_QUERY_KEY }, (questions) =>
      questions?.map((saved) =>
        saved.questionId === questionId ? { ...saved, isStarred } : saved,
      ),
    );
  });
}
