import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { saveSettings } from '../api';
import type { Settings } from '../types';
import { SETTINGS_QUERY_KEY } from './use-settings';

export function useSaveSettings(): UseMutationResult<Settings, ApiError, Settings> {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<Settings, ApiError, Settings>({
    mutationFn: saveSettings,
    onSuccess: (savedSettings) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEY, savedSettings);
      void navigate(ROUTES.TODAY, { replace: true });
    },
    onError: logoutOnUnauthorized,
  });
}
