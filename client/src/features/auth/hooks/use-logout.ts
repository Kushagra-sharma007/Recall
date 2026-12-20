import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { clearEmail } from '@/lib/email-storage';
import { clearToken } from '@/lib/token-storage';

export function useLogout(): () => void {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    clearToken();
    clearEmail();
    queryClient.clear();
    void navigate(ROUTES.LOGIN, { replace: true });
  };
}
