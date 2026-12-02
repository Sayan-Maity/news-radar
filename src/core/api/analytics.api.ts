import { apiClient } from './client';
import type {
  AnalyticsTimeQuery,
  FootfallResponse,
  DwellResponse,
  OccupancyResponse,
  DemographicsResponse,
  EntryExitQuery,
  EntryExitResponse,
} from '@/shared/types';

export const ANALYTICS_ENDPOINTS = {
  FOOTFALL: '/api/analytics/footfall',
  DWELL: '/api/analytics/dwell',
  OCCUPANCY: '/api/analytics/occupancy',
  DEMOGRAPHICS: '/api/analytics/demographics',
  ENTRY_EXIT: '/api/analytics/entry-exit',
} as const;

export const getFootfallApi = (query: AnalyticsTimeQuery): Promise<FootfallResponse> => {
  return apiClient<FootfallResponse>(ANALYTICS_ENDPOINTS.FOOTFALL, {
    method: 'POST',
    body: JSON.stringify(query),
  });
};

export const getDwellApi = (query: AnalyticsTimeQuery): Promise<DwellResponse> => {
  return apiClient<DwellResponse>(ANALYTICS_ENDPOINTS.DWELL, {
    method: 'POST',
    body: JSON.stringify(query),
  });
};

export const getOccupancyApi = (query: AnalyticsTimeQuery): Promise<OccupancyResponse> => {
  return apiClient<OccupancyResponse>(ANALYTICS_ENDPOINTS.OCCUPANCY, {
    method: 'POST',
    body: JSON.stringify(query),
  });
};

export const getDemographicsApi = (query: AnalyticsTimeQuery): Promise<DemographicsResponse> => {
  return apiClient<DemographicsResponse>(ANALYTICS_ENDPOINTS.DEMOGRAPHICS, {
    method: 'POST',
    body: JSON.stringify(query),
  });
};

export const getEntryExitApi = (query: EntryExitQuery): Promise<EntryExitResponse> => {
  return apiClient<EntryExitResponse>(ANALYTICS_ENDPOINTS.ENTRY_EXIT, {
    method: 'POST',
    body: JSON.stringify(query),
  });
};
