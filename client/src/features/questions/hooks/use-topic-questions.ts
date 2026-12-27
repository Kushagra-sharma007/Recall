import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getTopicQuestions } from '../api';
import type { QuestionDetail } from '../types';
import { QUESTIONS_QUERY_KEY } from './use-starred-questions';

export function useTopicQuestions(topicId: string): UseQueryResult<QuestionDetail[], ApiError> {
  const query = useQuery<QuestionDetail[], ApiError>({
    queryKey: [...QUESTIONS_QUERY_KEY, 'topic', topicId],
    queryFn: () => getTopicQuestions(topicId),
  });
  useLogoutOnQueryError(query.error);

  return query;
}
