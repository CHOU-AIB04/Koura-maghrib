import { useCallback, useRef } from 'react';
import { useUserStore } from '../store/userStore';

export function useAdMob() {
  const { profile } = useUserStore();
  const isPremium = profile?.is_premium ?? false;
  const isLoadingAd = useRef(false);

  const showRewardedAd = useCallback(
    async (onRewarded: () => void): Promise<boolean> => {
      if (isPremium) {
        onRewarded();
        return true;
      }
      if (isLoadingAd.current) return false;
      isLoadingAd.current = true;
      try {
        // In production: integrate with actual AdMob SDK
        // For now, simulate a rewarded ad with a delay
        await new Promise<void>((resolve) => setTimeout(resolve, 500));
        onRewarded();
        return true;
      } catch {
        return false;
      } finally {
        isLoadingAd.current = false;
      }
    },
    [isPremium]
  );

  const showInterstitialAd = useCallback(async (): Promise<boolean> => {
    if (isPremium) return false;
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
      return true;
    } catch {
      return false;
    }
  }, [isPremium]);

  return { showRewardedAd, showInterstitialAd, isPremium };
}
