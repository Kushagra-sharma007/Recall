import { useEffect } from 'react';

import type { ApiError } from '@/lib/api-error';

import { useLogoutOnUnauthorized } from './use-logout-on-unauthorized';

/** For queries, which have no onError: logs the learner out when the token has expired. */
export function useLogoutOnQueryError(error: ApiError | null): void {
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  useEffect(() => {
    if (error !== null) {
      logoutOnUnauthorized(error);
    }
  }, [error, logoutOnUnauthorized]);
}
