import { create } from 'zustand';
import type { EntryExitRecord } from '@/shared/types';

interface EntriesState {
  records: EntryExitRecord[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  setEntries: (data: { records: EntryExitRecord[]; totalRecords: number; totalPages: number }) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

export const useEntriesStore = create<EntriesState>((set) => ({
  records: [],
  totalRecords: 0,
  totalPages: 1,
  currentPage: 1,
  pageSize: 25,

  setEntries: ({ records, totalRecords, totalPages }) =>
    set({ records, totalRecords, totalPages }),

  setPage: (currentPage) => set({ currentPage }),
  setPageSize: (pageSize) => set({ pageSize, currentPage: 1 }),
}));
