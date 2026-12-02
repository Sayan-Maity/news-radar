import { apiClient } from './client';
import type { LoginRequest, LoginResponse } from '@/shared/types';

export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
} as const;

export const loginApi = (payload: LoginRequest): Promise<LoginResponse> => {
  return apiClient<LoginResponse>(AUTH_ENDPOINTS.LOGIN, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};
