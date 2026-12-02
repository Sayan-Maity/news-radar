import { create } from 'zustand';
import type { AlertEvent, LiveOccupancyEvent } from '@/shared/types';

interface DashboardState {
  liveOccupancy: number | null;
  footfallToday: number | null;
  avgDwellMinutes: number | null;
  recentAlerts: AlertEvent[];
  setLiveOccupancy: (count: number) => void;
  updateFromLiveEvent: (event: LiveOccupancyEvent) => void;
  addAlert: (alert: AlertEvent) => void;
  clearAlerts: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  liveOccupancy: null,
  footfallToday: null,
  avgDwellMinutes: null,
  recentAlerts: [],

  setLiveOccupancy: (count) => set({ liveOccupancy: count }),

  updateFromLiveEvent: (event) => {
    set({ liveOccupancy: event.siteOccupancy });
  },

  addAlert: (alert) => {
    set((state) => ({
      recentAlerts: [alert, ...state.recentAlerts].slice(0, 50),
    }));
  },

  clearAlerts: () => set({ recentAlerts: [] }),
}));
