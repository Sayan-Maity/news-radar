import { apiClient } from './client';

export const SIMULATION_ENDPOINTS = {
  START: '/api/sim/start',
  STOP: '/api/sim/stop',
} as const;

export const startSimulationApi = (): Promise<{ message: string }> => {
  return apiClient<{ message: string }>(SIMULATION_ENDPOINTS.START);
};

export const stopSimulationApi = (): Promise<{ message: string }> => {
  return apiClient<{ message: string }>(SIMULATION_ENDPOINTS.STOP);
};
