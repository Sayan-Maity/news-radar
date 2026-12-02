import { create } from 'zustand';
import type { Site } from '@/shared/types';
import { ENV } from '@/core/config/env';

interface SiteState {
  sites: Site[];
  selectedSiteId: string | null;
  setSites: (sites: Site[]) => void;
  setSelectedSiteId: (siteId: string) => void;
}

export const useSiteStore = create<SiteState>((set) => ({
  sites: [],
  selectedSiteId: localStorage.getItem(ENV.SITE_KEY),

  setSites: (sites) => {
    set((state) => {
      const nextSiteId = state.selectedSiteId || sites[0]?.siteId || null;
      if (nextSiteId) localStorage.setItem(ENV.SITE_KEY, nextSiteId);
      return { sites, selectedSiteId: nextSiteId };
    });
  },

  setSelectedSiteId: (siteId) => {
    localStorage.setItem(ENV.SITE_KEY, siteId);
    set({ selectedSiteId: siteId });
  },
}));
