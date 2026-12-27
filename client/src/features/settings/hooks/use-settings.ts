import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getSettings } from '../api';
import type { Settings } from '../types';

export const SETTINGS_QUERY_KEY = ['settings'] as const;

export function useSettings(): UseQueryResult<Settings, ApiError> {
  const query = useQuery<Settings, ApiError>({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: getSettings,
  });
  useLogoutOnQueryError(query.error);

  return query;
}
