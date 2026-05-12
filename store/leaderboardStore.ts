import { create } from 'zustand';
import type { LeaderboardEntry } from '../types';
import { getLeaderboard } from '../lib/supabase';

type FilterType = 'global' | 'MA' | 'DZ' | 'TN';

interface LeaderboardState {
  entries: LeaderboardEntry[];
  filter: FilterType;
  isLoading: boolean;
  lastFetched: number | null;

  setFilter: (filter: FilterType) => void;
  fetchLeaderboard: (filter?: FilterType) => Promise<void>;
  updateEntry: (entry: Partial<LeaderboardEntry> & { id: string }) => void;
}

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  entries: [],
  filter: 'global',
  isLoading: false,
  lastFetched: null,

  setFilter: (filter) => {
    set({ filter });
    get().fetchLeaderboard(filter);
  },

  fetchLeaderboard: async (filter) => {
    const activeFilter = filter ?? get().filter;
    const { lastFetched } = get();
    const now = Date.now();
    if (lastFetched && now - lastFetched < 30_000) return;

    set({ isLoading: true });
    try {
      const entries = await getLeaderboard(activeFilter);
      set({ entries, isLoading: false, lastFetched: now });
    } catch {
      set({ isLoading: false });
    }
  },

  updateEntry: (entry) => {
    const { entries } = get();
    const idx = entries.findIndex((e) => e.id === entry.id);
    if (idx === -1) return;
    const updated = [...entries];
    updated[idx] = { ...updated[idx], ...entry };
    set({ entries: updated });
  },
}));
