import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import type { Challenge, DailyChallenge, GameSession, LeaderboardEntry, UserBadge, UserProfile } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

const ExpoSecureStoreAdapter = {
  getItem: (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value),
  removeItem: (key: string): Promise<void> => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export async function signInAnonymously() {
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data as UserProfile;
}

export async function createUserProfile(profile: Omit<UserProfile, 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('users')
    .insert(profile)
    .select()
    .single();
  if (error) throw error;
  return data as UserProfile;
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as UserProfile;
}

export async function getLeaderboard(filter: 'global' | 'MA' | 'DZ' | 'TN'): Promise<LeaderboardEntry[]> {
  if (filter === 'global') {
    const { data, error } = await supabase
      .from('leaderboard_global')
      .select('*')
      .order('rank', { ascending: true })
      .limit(100);
    if (error) return [];
    return (data ?? []) as LeaderboardEntry[];
  } else {
    const { data, error } = await supabase
      .from('leaderboard_by_country')
      .select('*')
      .eq('country', filter)
      .order('country_rank', { ascending: true })
      .limit(100);
    if (error) return [];
    return (data ?? []) as LeaderboardEntry[];
  }
}

export async function getDailyChallenge(): Promise<DailyChallenge | null> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('daily_challenges')
    .select('*')
    .eq('challenge_date', today)
    .single();
  if (error) return null;
  return data as DailyChallenge;
}

export async function getChallengeByCode(code: string): Promise<Challenge | null> {
  const { data, error } = await supabase
    .from('challenges')
    .select('*')
    .eq('code', code.toUpperCase())
    .single();
  if (error) return null;
  return data as Challenge;
}

export async function getUserBadges(userId: string): Promise<UserBadge[]> {
  const { data, error } = await supabase
    .from('user_badges')
    .select('*')
    .eq('user_id', userId);
  if (error) return [];
  return (data ?? []) as UserBadge[];
}

export async function getUserGameSessions(userId: string, limit = 20): Promise<GameSession[]> {
  const { data, error } = await supabase
    .from('game_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as GameSession[];
}

type RealtimeCallback<T> = (payload: T) => void;

export function subscribeToChallenge(code: string, cb: RealtimeCallback<Challenge>) {
  return supabase
    .channel(`challenge:${code}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'challenges',
        filter: `code=eq.${code}`,
      },
      (payload) => cb(payload.new as Challenge)
    )
    .subscribe();
}

export function subscribeToLeaderboard(country: string, cb: RealtimeCallback<unknown>) {
  return supabase
    .channel(`leaderboard:${country}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'game_sessions',
      },
      (payload) => cb(payload.new)
    )
    .subscribe();
}
