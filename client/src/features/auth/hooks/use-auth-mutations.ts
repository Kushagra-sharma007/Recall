import { useMutation, type UseMutationResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/constants/routes';
import type { ApiError } from '@/lib/api-error';
import { saveToken } from '@/lib/token-storage';

import { login, register } from '../api';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types';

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

function useSaveTokenAndContinue(): (response: AuthResponse) => void {
  const navigate = useNavigate();
  return (response) => {
    saveToken(response.token);
    void navigate(ROUTES.TODAY, { replace: true });
  };
}
