import { HTTP_STATUS } from '@/constants/http';
import type { ApiError } from '@/lib/api-error';

import { useLogout } from './use-logout';

export function useLogoutOnUnauthorized(): (error: ApiError) => void {
  const logout = useLogout();

  return (error) => {
    if (error.status === HTTP_STATUS.UNAUTHORIZED) {
      logout();
    }
  };
}
