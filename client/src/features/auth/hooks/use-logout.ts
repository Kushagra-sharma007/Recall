import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { clearEmail } from '@/lib/email-storage';
import { clearToken } from '@/lib/token-storage';

import type { ExpiredLogin } from './use-expired-login';

export function useLogout(): (expiredLogin?: ExpiredLogin) => void {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (expiredLogin) => {
    clearToken();
    clearEmail();
    queryClient.clear();
    void navigate(ROUTES.LOGIN, { replace: true, state: expiredLogin });
  };
}
