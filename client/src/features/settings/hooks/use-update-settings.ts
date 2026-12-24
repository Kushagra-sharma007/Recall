import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { useLogoutOnUnauthorized } from '@/features/auth/hooks/use-logout-on-unauthorized';
import type { ApiError } from '@/lib/api-error';

import { saveSettings } from '../api';
import type { Settings } from '../types';
import { SETTINGS_QUERY_KEY } from './use-settings';

export function useUpdateSettings(): UseMutationResult<Settings, ApiError, Settings> {
  const queryClient = useQueryClient();
  const logoutOnUnauthorized = useLogoutOnUnauthorized();

  return useMutation<Settings, ApiError, Settings>({
    mutationFn: saveSettings,
    onMutate: (settings) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEY, settings);
    },
    onSuccess: (savedSettings) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEY, savedSettings);
    },
    onError: (error) => {
      logoutOnUnauthorized(error);
      void queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}
