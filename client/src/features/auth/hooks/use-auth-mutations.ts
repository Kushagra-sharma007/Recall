import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { saveEmail } from '@/lib/email-storage';
import { saveToken } from '@/lib/token-storage';

import { login, register } from '../api';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types';
import { useExpiredLogin } from './use-expired-login';

export function useRegister(): UseMutationResult<AuthResponse, ApiError, RegisterRequest> {
  const saveTokenAndContinue = useSaveTokenAndContinue();
  return useMutation<AuthResponse, ApiError, RegisterRequest>({
    mutationFn: register,
    onSuccess: saveTokenAndContinue,
  });
}

export function useLogin(): UseMutationResult<AuthResponse, ApiError, LoginRequest> {
  const saveTokenAndContinue = useSaveTokenAndContinue();
  return useMutation<AuthResponse, ApiError, LoginRequest>({
    mutationFn: login,
    onSuccess: saveTokenAndContinue,
  });
}

function useSaveTokenAndContinue(): (response: AuthResponse, request: LoginRequest) => void {
  const navigate = useNavigate();
  const { returnTo = ROUTES.TODAY } = useExpiredLogin() ?? {};
  return (response, request) => {
    saveToken(response.token);
    saveEmail(request.email);
    void navigate(response.isSetupComplete ? returnTo : ROUTES.SETUP, { replace: true });
  };
}
