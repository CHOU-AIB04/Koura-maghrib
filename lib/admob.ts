import { Platform } from 'react-native';

const IS_ANDROID = Platform.OS === 'android';

export const AdMobIds = {
  rewarded: IS_ANDROID
    ? (process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID ?? 'ca-app-pub-3940256099942544/5224354917')
    : (process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS ?? 'ca-app-pub-3940256099942544/1712485313'),
  interstitial: IS_ANDROID
    ? (process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID ?? 'ca-app-pub-3940256099942544/1033173712')
    : (process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS ?? 'ca-app-pub-3940256099942544/4411468910'),
  banner: IS_ANDROID
    ? (process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID ?? 'ca-app-pub-3940256099942544/6300978111')
    : (process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS ?? 'ca-app-pub-3940256099942544/2934735716'),
  appId: IS_ANDROID
    ? (process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713')
    : (process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511'),
};

let gameCount = 0;

export function incrementGameCount() {
  gameCount++;
}

export function shouldShowInterstitial(): boolean {
  return gameCount > 0 && gameCount % 3 === 0;
}

export function resetGameCount() {
  gameCount = 0;
}
