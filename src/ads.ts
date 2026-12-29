// Ads (react-native-google-mobile-ads). Banners in reserved strips away from the game (Banner.tsx); one full-screen
// ad on the way out of the results. Never on the calling, claim, win or player ticket screens.
// Nothing is requested before Google's consent form allows it.
import { Platform } from 'react-native';
import { create } from 'zustand';
import { TEST_ADS } from './testAds';

// Development and test phone builds use Google's public test units; only store bundles use the real ones. Never tap a real ad.
const ios = Platform.OS === 'ios', test = __DEV__ || TEST_ADS;
export const BANNER = test
  ? (ios ? 'ca-app-pub-3940256099942544/2934735716' : 'ca-app-pub-3940256099942544/6300978111')
  : (ios ? 'ca-app-pub-8366452176995091/5968865013' : 'ca-app-pub-8366452176995091/6352008391');
const FULL = test
  ? (ios ? 'ca-app-pub-3940256099942544/4411468910' : 'ca-app-pub-3940256099942544/1033173712')
  : (ios ? 'ca-app-pub-8366452176995091/3718106192' : 'ca-app-pub-8366452176995091/5358490922');

type Mod = typeof import('react-native-google-mobile-ads');
export const useAds = create<{ mod: Mod | null; ready: boolean; choices: boolean }>(() => ({ mod: null, ready: false, choices: false }));
let ad: ReturnType<Mod['InterstitialAd']['createForAdRequest']> | null = null;
let loaded = false, started = false, initialized = false;
let onClose: (() => void) | null = null;

const finish = () => { const f = onClose; onClose = null; f?.(); };
function preload(mod: Mod): void {
  loaded = false;
  ad = mod.InterstitialAd.createForAdRequest(FULL, { requestNonPersonalizedAdsOnly: true });
  ad.addAdEventListener(mod.AdEventType.LOADED, () => { loaded = true; });
  ad.addAdEventListener(mod.AdEventType.CLOSED, () => { finish(); preload(mod); });
  ad.addAdEventListener(mod.AdEventType.ERROR, () => { loaded = false; finish(); });
  ad.load();
}
async function applyConsent(mod: Mod): Promise<void> {
  const info = await mod.AdsConsent.getConsentInfo();
  useAds.setState({ choices: info.privacyOptionsRequirementStatus === 'REQUIRED' });
  if (!info.canRequestAds) return useAds.setState({ ready: false });
  if (!initialized) {
    initialized = true;
    await mod.default().setRequestConfiguration({ maxAdContentRating: mod.MaxAdContentRating.G });
    await mod.default().initialize();
    preload(mod);
  }
  useAds.setState({ ready: true });
}
/** Asks for consent where the law needs it, then starts the SDK. Once per app start, and not before the first run is over. */
export async function initAds(): Promise<void> {
  if (started) return;
  started = true;
  try {
    // Lazy, so a missing native module only means no ads.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-google-mobile-ads') as Mod;
    useAds.setState({ mod });
    await mod.AdsConsent.gatherConsent().catch(() => {}); // offline: the stored answer decides below
    await applyConsent(mod);
  } catch {
    useAds.setState({ ready: false });
  }
}
export async function changeAdChoices(): Promise<void> {
  const { mod } = useAds.getState();
  if (!mod) return;
  try { await mod.AdsConsent.showPrivacyOptionsForm(); await applyConsent(mod); } catch { /* the form can be opened again */ }
}
/** Shows the loaded ad and calls `done` when it closes. False, without calling `done`, when no ad is ready. */
export function showAd(done: () => void): boolean {
  if (!ad || !loaded || !useAds.getState().ready) return false;
  onClose = done;
  loaded = false;
  ad.show().catch(finish);
  return true;
}
