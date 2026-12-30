import { useLocation } from 'react-router';

import { HTTP_STATUS } from '@/constants/http';
import type { ApiError } from '@/lib/api-error';

import { useLogout } from './use-logout';

/** The login ends after a day. After the next login the learner returns to the same page. */
export function useLogoutOnUnauthorized(): (error: ApiError) => void {
  const logout = useLogout();
  const { pathname } = useLocation();

  return (error) => {
    if (error.status === HTTP_STATUS.UNAUTHORIZED) {
      logout({ returnTo: pathname });
    }
  };
}
