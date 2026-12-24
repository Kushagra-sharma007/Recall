import { apiClient } from '@/lib/api-client';

import type { AuthResponse, LoginRequest, RegisterRequest } from './types';

const AUTH_PATHS = {
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
} as const;

export async function register(request: RegisterRequest): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(AUTH_PATHS.REGISTER, request);
  return response.data;
}

export async function login(request: LoginRequest): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(AUTH_PATHS.LOGIN, request);
  return response.data;
}
