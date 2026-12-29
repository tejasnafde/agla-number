// The one purchase: pay once, no ads (RevenueCat, entitlement "no_ads"). It removes the banner and the full-screen ad and
// unlocks nothing else. Off until a public SDK key is in app.json extra.revenuecat. With no key, or no price from the store,
// the offer stays hidden (showOffer in logic.ts).
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { track } from './events';
import { ownsNoAds, whyNotBought, type Bought } from './logic';
import { useApp } from './store';

type RC = typeof import('react-native-purchases').default;
type Info = import('react-native-purchases').CustomerInfo;
type Package = import('react-native-purchases').PurchasesPackage;
let rc: RC | null = null, pkg: Package | null = null, busy = false;

function apply(info: Info): Bought {
  const noAds = ownsNoAds(info.entitlements.active), { s, save } = useApp.getState();
  if (noAds !== s.noAds) save({ noAds });
  return noAds ? 'owned' : 'none';
}
/** Reads what the user owns, and the product with the store's own price. Safe to call again: it only does what is still missing. */
export async function initPurchases(): Promise<void> {
  if (busy || pkg || Platform.OS === 'web') return;
  const keys = (Constants.expoConfig?.extra as { revenuecat?: { ios?: string; android?: string } } | undefined)?.revenuecat;
  const apiKey = Platform.OS === 'ios' ? keys?.ios : keys?.android;
  if (!apiKey) return;
  busy = true;
  try {
    if (!rc) {
      // Lazy, so a missing native module only means no offer.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = (require('react-native-purchases') as typeof import('react-native-purchases')).default;
      mod.configure({ apiKey });
      rc = mod;
      rc.addCustomerInfoUpdateListener(apply); // a slow payment (UPI, cash) can finish long after the button was pressed
    }
    apply(await rc.getCustomerInfo());
    const now = (await rc.getOfferings()).current;
    pkg = now?.lifetime ?? now?.availablePackages[0] ?? null;
    useApp.setState({ price: pkg?.product.priceString ?? null });
  } catch { /* offline or no store: no offer, and what the phone already knows about the purchase stays */ } finally { busy = false; }
}
export async function buyNoAds(from: 'settings' | 'results'): Promise<Bought> {
  if (!rc || !pkg) return 'failed';
  if (busy) return 'cancelled'; // a second tap while the store's sheet opens
  busy = true;
  track('noads_started', { from });
  try {
    const owned = apply((await rc.purchasePackage(pkg)).customerInfo) === 'owned';
    track(owned ? 'noads_bought' : 'noads_pending');
    return owned ? 'owned' : 'pending';
  } catch (e) {
    const why = whyNotBought(e as { code?: string; userCancelled?: boolean | null });
    if (why === 'owned') return await restoreNoAds();
    if (why === 'cancelled') track('noads_cancelled');
    else if (why === 'pending') track('noads_pending');
    else track('noads_failed', { step: 'buy', reason: 'error' });
    return why;
  } finally { busy = false; }
}
export async function restoreNoAds(): Promise<Bought> {
  if (!rc) return 'failed';
  try {
    const got = apply(await rc.restorePurchases());
    if (got === 'owned') track('noads_restored');
    else track('noads_failed', { step: 'restore', reason: 'not_owned' });
    return got;
  } catch {
    track('noads_failed', { step: 'restore', reason: 'error' });
    return 'failed';
  }
}
