// Ads (react-native-google-mobile-ads). Banners in reserved strips away from the game (Banner.tsx); one full-screen
// ad on the way out of the results. Never on the calling, claim, win or player ticket screens.
// Nothing is requested before Google's consent form allows it.
import { Platform } from 'react-native';
import { create } from 'zustand';
import { track } from './events';
import { TEST_TOOLS, setTelemetryConsent } from './telemetry';

// Development builds, and test builds made with APP_TEST_TOOLS=1, use Google's public test units; only store bundles use the real ones. Never tap a real ad.
const ios = Platform.OS === 'ios', test = __DEV__ || TEST_TOOLS;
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
/** What the current ad is doing, so a failure is reported once and says when it happened. */
let step: 'load' | 'show' | 'failed' = 'load';

const finish = () => { const f = onClose; onClose = null; f?.(); };
function fail(): void {
  if (step !== 'failed') track('ad_failed', { placement: 'after_game', at: step });
  step = 'failed';
  loaded = false;
  finish();
}
function preload(mod: Mod): void {
  loaded = false;
  step = 'load';
  ad = mod.InterstitialAd.createForAdRequest(FULL, { requestNonPersonalizedAdsOnly: true });
  ad.addAdEventListener(mod.AdEventType.LOADED, () => { loaded = true; });
  ad.addAdEventListener(mod.AdEventType.OPENED, () => track('ad_shown', { placement: 'after_game' }));
  ad.addAdEventListener(mod.AdEventType.CLOSED, () => { track('ad_closed', { placement: 'after_game' }); finish(); preload(mod); });
  ad.addAdEventListener(mod.AdEventType.ERROR, fail);
  ad.load();
}
/** Tells telemetry whether it may run: always where no form applies, else only if the player allowed storage on the device. */
async function reportConsent(mod: Mod, status: string): Promise<void> {
  if (status === mod.AdsConsentStatus.NOT_REQUIRED) return setTelemetryConsent(true);
  // Unknown (for example offline on the first start): leave telemetry as it was.
  if (status !== mod.AdsConsentStatus.OBTAINED) return;
  const choices = await mod.AdsConsent.getUserChoices().catch(() => null);
  if (choices) setTelemetryConsent(choices.storeAndAccessInformationOnDevice === true);
}
async function applyConsent(mod: Mod): Promise<void> {
  const info = await mod.AdsConsent.getConsentInfo();
  useAds.setState({ choices: info.privacyOptionsRequirementStatus === 'REQUIRED' });
  await reportConsent(mod, info.status);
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
/** With "Remove ads" bought no ad code starts and no form is shown, but telemetry still needs the consent answer. */
export async function checkConsentOnly(): Promise<void> {
  if (started) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-google-mobile-ads') as Mod;
    const info = await mod.AdsConsent.requestInfoUpdate();
    useAds.setState({ mod, choices: info.privacyOptionsRequirementStatus === 'REQUIRED' });
    await reportConsent(mod, info.status);
  } catch { /* offline: telemetry stays as it was */ }
}
/** `ads` is false when ads are removed: the answer then only counts for telemetry, and no ad code starts. */
export async function changeAdChoices(ads: boolean): Promise<void> {
  const { mod } = useAds.getState();
  if (!mod) return;
  try { await mod.AdsConsent.showPrivacyOptionsForm(); if (ads) await applyConsent(mod); else await reportConsent(mod, (await mod.AdsConsent.getConsentInfo()).status); } catch { /* the form can be opened again */ }
}
/** Shows the loaded ad and calls `done` when it closes. False, without calling `done`, when no ad is ready. */
export function showAd(done: () => void): boolean {
  if (!ad || !loaded || !useAds.getState().ready) return false;
  onClose = done;
  loaded = false;
  step = 'show';
  ad.show().catch(fail);
  return true;
}
