import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { useLogoutOnQueryError } from '@/features/auth/hooks/use-logout-on-query-error';
import type { ApiError } from '@/lib/api-error';

import { getDashboard } from '../api';
import type { Dashboard } from '../types';

export function useDashboard(): UseQueryResult<Dashboard, ApiError> {
  const query = useQuery<Dashboard, ApiError>({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    // Every review and lesson changes it, so the page never opens with an old one.
    gcTime: 0,
  });
  useLogoutOnQueryError(query.error);

  return query;
}
