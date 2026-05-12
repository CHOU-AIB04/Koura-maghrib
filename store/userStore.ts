import { create } from 'zustand';
import type { UserProfile, UserBadge, Country } from '../types';
import { getUserProfile, createUserProfile, updateUserProfile, getUserBadges } from '../lib/supabase';
import { getLevelNumber } from '../lib/scoring';

interface UserState {
  profile: UserProfile | null;
  badges: UserBadge[];
  isLoading: boolean;
  isOnboarded: boolean;

  setProfile: (profile: UserProfile) => void;
  setBadges: (badges: UserBadge[]) => void;
  setOnboarded: (val: boolean) => void;
  loadProfile: (userId: string) => Promise<void>;
  createProfile: (data: {
    id: string;
    username: string;
    country: Country;
    favorite_club?: string;
  }) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addXp: (amount: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  addBadge: (badge: UserBadge) => void;
  clear: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  badges: [],
  isLoading: false,
  isOnboarded: false,

  setProfile: (profile) => set({ profile }),
  setBadges: (badges) => set({ badges }),
  setOnboarded: (val) => set({ isOnboarded: val }),

  loadProfile: async (userId) => {
    set({ isLoading: true });
    try {
      const [profile, badges] = await Promise.all([
        getUserProfile(userId),
        getUserBadges(userId),
      ]);
      set({ profile, badges: badges ?? [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createProfile: async ({ id, username, country, favorite_club }) => {
    set({ isLoading: true });
    try {
      const profile = await createUserProfile({
        id,
        username,
        country,
        favorite_club: favorite_club ?? null,
        xp: 0,
        level: 1,
        streak: 0,
        last_played_date: null,
        total_games: 0,
        total_wins: 0,
        best_score: 0,
        is_premium: false,
        club_pack_morocco: false,
        club_pack_algeria: false,
        club_pack_tunisia: false,
        avatar_url: null,
      });
      set({ profile, isLoading: false, isOnboarded: true });
    } catch {
      set({ isLoading: false });
      throw new Error('Failed to create profile');
    }
  },

  updateProfile: async (updates) => {
    const { profile } = get();
    if (!profile) return;
    try {
      const updated = await updateUserProfile(profile.id, updates);
      set({ profile: updated });
    } catch {
      // Optimistic update fallback
    }
  },

  addXp: (amount) => {
    const { profile } = get();
    if (!profile) return;
    const newXp = profile.xp + amount;
    const newLevel = getLevelNumber(newXp);
    set({ profile: { ...profile, xp: newXp, level: newLevel } });
  },

  incrementStreak: () => {
    const { profile } = get();
    if (!profile) return;
    const today = new Date().toISOString().split('T')[0];
    const newStreak = profile.streak + 1;
    set({ profile: { ...profile, streak: newStreak, last_played_date: today } });
  },

  resetStreak: () => {
    const { profile } = get();
    if (!profile) return;
    set({ profile: { ...profile, streak: 0 } });
  },

  addBadge: (badge) => {
    const { badges } = get();
    if (badges.some((b) => b.badge_slug === badge.badge_slug)) return;
    set({ badges: [...badges, badge] });
  },

  clear: () => set({ profile: null, badges: [], isOnboarded: false }),
}));
