import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { HTTP_STATUS } from '@/constants/http';
import { ROUTES } from '@/constants/routes';
import { useLogout } from '@/features/auth/hooks/use-logout';
import type { ApiError } from '@/lib/api-error';

import { saveSettings } from '../api';
import type { Settings } from '../types';

export function useSaveSettings(): UseMutationResult<Settings, ApiError, Settings> {
  const navigate = useNavigate();
  const logout = useLogout();

  return useMutation<Settings, ApiError, Settings>({
    mutationFn: saveSettings,
    onSuccess: () => {
      void navigate(ROUTES.TODAY, { replace: true });
    },
    onError: (error) => {
      if (error.status === HTTP_STATUS.UNAUTHORIZED) {
        logout();
      }
    },
  });
}
