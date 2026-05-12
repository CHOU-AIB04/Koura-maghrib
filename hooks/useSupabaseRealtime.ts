import { useEffect, useRef } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { subscribeToChallenge, subscribeToLeaderboard } from '../lib/supabase';
import type { Challenge } from '../types';

export function useChallengeRealtime(
  code: string | null,
  onUpdate: (challenge: Challenge) => void
) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!code) return;

    channelRef.current = subscribeToChallenge(code, onUpdate);

    return () => {
      channelRef.current?.unsubscribe();
      channelRef.current = null;
    };
  }, [code]);
}

export function useLeaderboardRealtime(
  country: string,
  onUpdate: (payload: unknown) => void
) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    channelRef.current = subscribeToLeaderboard(country, onUpdate);

    return () => {
      channelRef.current?.unsubscribe();
      channelRef.current = null;
    };
  }, [country]);
}
