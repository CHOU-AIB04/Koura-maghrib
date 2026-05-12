import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

export const RC_API_KEY = Platform.OS === 'android'
  ? (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '')
  : (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '');

export const ENTITLEMENTS = {
  removeAds: 'remove_ads',
  clubPackMorocco: 'club_pack_morocco',
  clubPackAlgeria: 'club_pack_algeria',
  clubPackTunisia: 'club_pack_tunisia',
  allClubs: 'all_clubs_bundle',
} as const;

export const PRODUCT_IDS = {
  removeAds: 'remove_ads_199',
  clubPackMorocco: 'club_pack_morocco_099',
  clubPackAlgeria: 'club_pack_algeria_099',
  clubPackTunisia: 'club_pack_tunisia_099',
  allClubs: 'all_clubs_bundle_199',
} as const;

export async function initRevenueCat(userId?: string) {
  try {
    Purchases.configure({ apiKey: RC_API_KEY, appUserID: userId });
  } catch {
    // RevenueCat not available in Expo Go — silently fail
  }
}

export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  try {
    return await Purchases.getCustomerInfo();
  } catch {
    return null;
  }
}

export async function getOfferings(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? [];
  } catch {
    return [];
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo | null> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo;
  } catch {
    return null;
  }
}

export async function restorePurchases(): Promise<CustomerInfo | null> {
  try {
    return await Purchases.restorePurchases();
  } catch {
    return null;
  }
}

export function hasEntitlement(customerInfo: CustomerInfo, entitlement: string): boolean {
  return entitlement in (customerInfo.entitlements.active ?? {});
}

export function isPremium(customerInfo: CustomerInfo): boolean {
  return hasEntitlement(customerInfo, ENTITLEMENTS.removeAds);
}
