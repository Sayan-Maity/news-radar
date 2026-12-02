import { apiClient } from './client';
import type { Site } from '@/shared/types';

export const SITES_ENDPOINTS = {
  LIST: '/api/sites',
  DETAIL: (id: string) => `/api/sites/${id}`,
} as const;

export const getSitesApi = (): Promise<Site[]> => {
  return apiClient<Site[]>(SITES_ENDPOINTS.LIST);
};

export const getSiteByIdApi = (id: string): Promise<Site> => {
  return apiClient<Site>(SITES_ENDPOINTS.DETAIL(id));
};
