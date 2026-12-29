import { AnekDevanagari_500Medium, AnekDevanagari_600SemiBold, AnekDevanagari_700Bold, AnekDevanagari_800ExtraBold } from '@expo-google-fonts/anek-devanagari';
import { YatraOne_400Regular } from '@expo-google-fonts/yatra-one';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar, setStatusBarStyle } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { checkConsentOnly, initAds } from './ads';
import { ErrorBoundary } from './ErrorBoundary';
import { track } from './events';
import { t } from './i18n';
import { initPurchases } from './purchases';
import { Call } from './screens/Call';
import { Check, Claim, Paper, Who, Win } from './screens/Claim';
import { First, Home, Setup } from './screens/Home';
import { Help, Licences, Results, Settings } from './screens/Settings';
import { Code, OneTicket, Play, Tickets } from './screens/Tickets';
import { NO_SAVE, useApp, type Arg, type Route } from './store';
import { initTelemetry } from './telemetry';
import { C, CLOTH } from './theme';
import { Rise, T } from './ui';

const SCREENS: Record<Route, React.ComponentType> = { first: First, home: Home, setup: Setup, settings: Settings, help: Help, licences: Licences, results: Results, call: Call, claim: Claim, who: Who, check: Check, paper: Paper, win: Win, tickets: Tickets, ticket: OneTicket, code: Code, play: Play };
/** Where the Android back button goes. Results has no way back: the game is over. */
const BACK: Partial<Record<Route, Route>> = { setup: 'home', settings: 'home', help: 'settings', licences: 'settings', call: 'home', claim: 'call', who: 'claim', check: 'who', paper: 'who', win: 'call', tickets: 'home', ticket: 'tickets', code: 'home', play: 'home' };
function goBack(): boolean {
  const { route, arg, pending, go } = useApp.getState();
  if (pending || route === 'results') return true;
  const to: [Route, Arg?] | undefined = route === 'play' && arg.back ? ['ticket', { i: arg.i }] : BACK[route] ? [BACK[route]!, { k: arg.k }] : undefined;
  if (!to) return false;
  go(...to);
  return true;
}

// Before anything draws, so an error on the first screen is recorded too.
initTelemetry();
track('app_open');
{
  const { route, game } = useApp.getState();
  track('screen_view', { screen: route });
  if (route === 'call' && game) track('game_resumed', { called: game.idx, from: 'app' });
}

/** The game has its own error boundary, and so have the tickets and the menus: the key below makes a new one for each. */
const partOf = (r: Route) => (['call', 'claim', 'who', 'check', 'paper', 'win', 'results'].includes(r) ? 'game' : ['tickets', 'ticket', 'code', 'play'].includes(r) ? 'tickets' : 'menu');
const openScreen = () => useApp.getState().route;
// No flood here: the part that draws it may be the part that broke.
const goHome = () => useApp.setState((s) => ({ route: 'home', arg: {}, pending: null, nonce: s.nonce + 1 }));

export default function App() {
  return <ErrorBoundary screen={openScreen} onHome={goHome}><Main /></ErrorBoundary>;
}

function Main() {
  const [loaded, fontError] = useFonts({ YatraOne_400Regular, AnekDevanagari_500Medium, AnekDevanagari_600SemiBold, AnekDevanagari_700Bold, AnekDevanagari_800ExtraBold });
  const route = useApp((s) => s.route), nonce = useApp((s) => s.nonce), ui = useApp((s) => s.s.ui), seen = useApp((s) => s.s.seen), noAds = useApp((s) => s.s.noAds);
  // The phone lies on a table between calls: it stays awake while the app is open.
  useKeepAwake();
  // Upright everywhere; only the room view on the calling screen unlocks sideways.
  useEffect(() => { void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, []);
  useEffect(() => { if (seen) void (noAds ? checkConsentOnly() : initAds()); }, [seen, noAds]);
  useEffect(() => { if (seen) void initPurchases(); }, [seen]);
  useEffect(() => { const sub = BackHandler.addEventListener('hardwareBackPress', goBack); return () => sub.remove(); }, []);
  // Set again on every screen: a sheet or the phone's share menu can leave the wrong colour behind.
  const bar = CLOTH[route] === C.rani || CLOTH[route] === C.teal ? 'light' : 'dark';
  useEffect(() => { setStatusBarStyle(bar); }, [bar, nonce]);
  const touch = useRef({ x: 0, y: 0 });
  if (!loaded && !fontError) return <View style={{ flex: 1, backgroundColor: C.haldi }} />;
  const Now = SCREENS[route];
  return (
    <SafeAreaProvider>
      <StatusBar style={bar} />
      <View style={{ flex: 1, backgroundColor: CLOTH[route] }} onTouchStart={(e) => { touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; }}>
        {/* The language is part of the key: every word on the screen is drawn again when it changes. */}
        <ErrorBoundary key={partOf(route)} screen={openScreen} onHome={goHome}><Now key={`${route}-${nonce}-${ui}`} /></ErrorBoundary>
        <Flood touch={touch} />
        <Toast />
      </View>
    </SafeAreaProvider>
  );
}

/** The next cloth spreads from the tap, then the next screen is on it. */
function Flood({ touch }: { touch: React.RefObject<{ x: number; y: number }> }) {
  const pending = useApp((s) => s.pending), { width: w, height: h } = useWindowDimensions();
  const grow = useRef(new Animated.Value(0)).current, fade = useRef(new Animated.Value(1)).current;
  const [cloth, setCloth] = useState<{ x: number; y: number; r: number; color: string } | null>(null);
  useEffect(() => {
    if (!pending) return;
    const s = useApp.getState(), color = CLOTH[pending.route];
    if (color === CLOTH[s.route]) return s.arrive();
    const { x, y } = touch.current ?? { x: w / 2, y: h }, r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 20;
    grow.setValue(0.01); fade.setValue(1); setCloth({ x, y, r, color });
    Animated.timing(grow, { toValue: 1, duration: 380, easing: Easing.bezier(0.4, 0, 0.3, 1), useNativeDriver: true }).start(() => {
      useApp.getState().arrive();
      Animated.timing(fade, { toValue: 0, duration: 160, delay: 40, useNativeDriver: true }).start(() => setCloth(null));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);
  if (!cloth) return null;
  return <View pointerEvents={pending ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}><Animated.View style={{ position: 'absolute', left: cloth.x - cloth.r, top: cloth.y - cloth.r, width: cloth.r * 2, height: cloth.r * 2, borderRadius: cloth.r, backgroundColor: cloth.color, opacity: fade, transform: [{ scale: grow }] }} /></View>;
}
function Toast() {
  const text = useApp((s) => s.toast);
  useEffect(() => { if (!text) return; const id = setTimeout(() => useApp.setState({ toast: '' }), 2600); return () => clearTimeout(id); }, [text]);
  if (!text) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, bottom: 120 }}><Rise key={text} delay={0} style={{ backgroundColor: C.ink, borderRadius: 16, padding: 15 }}><View accessibilityLiveRegion="polite"><T w={6} center color={C.ivory}>{text === NO_SAVE ? t('noSave') : text}</T></View></Rise></View>;
}
