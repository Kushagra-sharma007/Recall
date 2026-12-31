import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getTodaySession } from '../api';
import type { TodaySession } from '../types';

export const TODAY_SESSION_QUERY_KEY = ['sessions', 'today'];

/**
 * Every answer changes the session, so a page shows it only after it is loaded again
 * (`isFetching`), never from the cache.
 */
export function useTodaySession(): UseQueryResult<TodaySession, ApiError> {
  const query = useQuery<TodaySession, ApiError>({
    queryKey: TODAY_SESSION_QUERY_KEY,
    queryFn: getTodaySession,
    // Loading it again in the middle of a session would throw the learner out of it.
    refetchOnReconnect: false,
  });
  useLogoutOnQueryError(query.error);

  return query;
}
