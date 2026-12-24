import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { getSettings } from '../api';
import type { Settings } from '../types';

export const SETTINGS_QUERY_KEY = ['settings'] as const;

export function useSettings(): UseQueryResult<Settings, ApiError> {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();
  const query = useQuery<Settings, ApiError>({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: getSettings,
  });

  useEffect(() => {
    if (query.error !== null) {
      logoutOnUnauthorized(query.error);
    }
  }, [query.error, logoutOnUnauthorized]);

  return query;
}
