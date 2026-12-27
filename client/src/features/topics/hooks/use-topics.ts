import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getTopic, getTopics } from '../api';
import type { TopicDetail, TopicSummary } from '../types';

export const TOPICS_QUERY_KEY = ['topics'] as const;

export function useTopics(): UseQueryResult<TopicSummary[], ApiError> {
  const query = useQuery<TopicSummary[], ApiError>({
    queryKey: TOPICS_QUERY_KEY,
    queryFn: getTopics,
  });
  useLogoutOnQueryError(query.error);

  return query;
}

export function useTopic(topicId: string): UseQueryResult<TopicDetail, ApiError> {
  const query = useQuery<TopicDetail, ApiError>({
    queryKey: [...TOPICS_QUERY_KEY, topicId],
    queryFn: () => getTopic(topicId),
  });
  useLogoutOnQueryError(query.error);

  return query;
}
