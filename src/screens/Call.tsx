// The calling screen: tap the bag, a coin jumps out, the number is shown and spoken.
import * as ScreenOrientation from 'expo-screen-orientation';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { CoinArt, Flower, HALDI_BAG, Icon, STITCHES } from '../draw';
import { t, winName } from '../i18n';
import { HI, NICK, TURN, en, fixedClip } from '../logic';
import { sayNumber } from '../caller';
import { buzz, hush, sfx, talking } from '../sound';
import { called, draw, finish, notify, setPaused, setWon, useApp } from '../store';
import { C } from '../theme';
import { Btn, Label, OUT, Row, Seg, Sheet, T, Tap, useSmall } from '../ui';
import { Bag } from './Bag';
import { track } from '../events';
import { CallerPick, SayPick, SpeedPick } from './Picks';

const bez = Easing.bezier(0.25, 0.8, 0.35, 1);
let still = false; // the phone's "reduce motion" setting
void AccessibilityInfo.isReduceMotionEnabled().then((v) => { still = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { still = v; });

/** Yatra One's digits sit high in their line; this share of the size puts them in the middle of the coin. */
const SIT = 0.055;
/** Jumps out blank and spinning, then shows its number upright. Digits never spin. */
function Coin({ n, c, fresh, from, room }: { n: number; c: number; fresh: boolean; from: number; room: boolean }) {
  const p = useRef(new Animated.Value(fresh && !still ? 0 : 1)).current;
  useEffect(() => { const a = Animated.timing(p, { toValue: 1, duration: 560, easing: Easing.linear, useNativeDriver: true }); a.start(); return () => a.stop(); }, [p]);
  const at = (input: number[], out: number[]) => p.interpolate({ inputRange: input, outputRange: out, easing: bez });
  const size = c * (n < 10 ? 0.82 : room ? 0.7 : 0.68);
  return (
    <Animated.View style={{ position: 'absolute', width: c, height: c, transform: [{ translateY: at([0, 0.72, 1], [from, -c * 0.05, 0]) }, { scale: at([0, 0.72, 1], [0.18, 1.05, 1]) }] }}>
      <Animated.View style={{ transform: [{ scaleY: p.interpolate({ inputRange: [0, 0.18, 0.36, 0.54, 0.72, 1], outputRange: [1, 0.08, 1, 0.08, 1, 1] }) }] }}><CoinArt size={c} /></Animated.View>
      <Animated.View accessible accessibilityLabel={en(n)} style={{ position: 'absolute', width: c, height: c, alignItems: 'center', justifyContent: 'center', opacity: at([0, 0.55, 0.82, 1], [0, 0, 1, 1]), transform: [{ scale: at([0, 0.55, 0.82, 1], [0.5, 0.5, 1.1, 1]) }] }}>
        <T num size={size} lh={1.3} maxFontSizeMultiplier={1} style={{ letterSpacing: -size * 0.02, transform: [{ translateY: size * SIT }] }}>{n}</T>
        {TURN.has(n) ? <View style={{ position: 'absolute', bottom: c * (room ? 0.12 : 0.17), width: c * 0.4, height: c * 0.035, borderRadius: 9, backgroundColor: C.ink }} /> : null}
      </Animated.View>
    </Animated.View>
  );
}
/** The last coin flies up to the garland. */
function Leaving({ n, c, to, plain }: { n: number; c: number; to: [number, number]; plain: boolean }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(p, { toValue: 1, duration: plain ? 200 : 430, easing: Easing.bezier(0.5, 0, 0.3, 1), useNativeDriver: true }).start(); }, [p, plain]);
  const i = (o: number[]) => p.interpolate({ inputRange: [0, 0.6, 1], outputRange: o });
  return (
    <Animated.View style={{ position: 'absolute', width: c, height: c, opacity: plain ? i([1, 0.3, 0]) : 1, transform: plain ? [{ scale: i([1, 0.95, 0.9]) }] : [{ translateX: i([0, to[0] * 0.35, to[0]]) }, { translateY: i([0, to[1] * 0.75, to[1]]) }, { scale: i([1, 0.42, 0.18]) }] }}>
      <CoinArt size={c} />
      <View style={{ position: 'absolute', width: c, height: c, alignItems: 'center', justifyContent: 'center' }}><T num size={c * 0.68} lh={1.3} maxFontSizeMultiplier={1} style={{ transform: [{ translateY: c * 0.68 * SIT }] }}>{n}</T></View>
    </Animated.View>
  );
}
function Bloom({ n, x, y, size }: { n: number; x: number; y: number; size: number }) {
  const px = useRef(new Animated.Value(x)).current, py = useRef(new Animated.Value(y)).current, sway = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    sway.setValue(0);
    Animated.parallel([
      Animated.timing(px, { toValue: x, duration: 480, easing: OUT, useNativeDriver: true }), Animated.timing(py, { toValue: y, duration: 480, easing: OUT, useNativeDriver: true }),
      Animated.timing(sway, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
  }, [x, y, px, py, sway]);
  return (
    <Animated.View style={{ position: 'absolute', left: -size / 2, top: -size / 2, width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: px }, { translateY: py }, { rotate: sway.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: still ? ['0deg', '0deg', '0deg', '0deg'] : ['9deg', '-6deg', '3deg', '0deg'] }) }] }}>
      <View style={{ position: 'absolute' }}><Flower size={size} disc /></View>
      <T num size={size * 0.36} lh={1.3} maxFontSizeMultiplier={1}>{n}</T>
    </Animated.View>
  );
}
const Side = ({ icon, label, onPress, light, wide, dim }: { icon: 'say' | 'hand' | 'turn'; label: string; onPress: () => void; light?: boolean; wide?: boolean; dim?: boolean }) => (
  <Tap onPress={onPress} label={label} style={{ height: wide ? 48 : 86, width: wide ? '100%' : 82, gap: 4, borderRadius: wide ? 16 : 24, alignItems: 'center', justifyContent: 'center', backgroundColor: light ? C.ivory : dim ? C.raniDD : C.raniD }}>
    {wide ? null : <Icon name={icon} size={32} color={light ? C.ink : C.ivory} />}<T w={6} size={15} lh={1.15} center color={light ? C.ink : C.ivory} maxFontSizeMultiplier={1.1}>{label}</T>
  </Tap>
);

export function Call() {
  const game = useApp((x) => x.game), s = useApp((x) => x.s), paused = useApp((x) => x.paused), go = useApp((x) => x.go), back = useApp((x) => x.arg.back);
  const ins = useSafeAreaInsets(), { width: W, height: H } = useWindowDimensions(), small = useSmall();
  const [room, setRoom] = useState(false);
  const land = room && W > H;
  const idx = game?.idx ?? 0;
  // `seen` trails the saved game while a coin is in the air: words, board and garland follow it.
  const [seen, setSeen] = useState(idx), [hung, setHung] = useState(idx), [fresh, setFresh] = useState(false), [leaving, setLeaving] = useState<number | null>(null);
  const [coin, setCoin] = useState<number | null>(idx ? game!.order[idx - 1] : null);
  const [board, setBoard] = useState(false), [sheet, setSheet] = useState<'' | 'menu' | 'winners' | 'end'>(''), [note, setNote] = useState(!!back && idx > 0);
  const [area, setArea] = useState({ w: 0, h: 0 }), [sewn, setSewn] = useState(0), [left, setLeft] = useState(0);
  const busy = useRef(false), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shake = useRef(new Animated.Value(1)).current, words = useRef(new Animated.Value(1)).current, bv = useRef(new Animated.Value(0)).current;

  useEffect(() => () => { timers.current.forEach(clearTimeout); void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, []);
  useEffect(() => { void ScreenOrientation.lockAsync(room ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, [room]);
  useEffect(() => { Animated.timing(bv, { toValue: board ? 1 : 0, duration: 420, easing: OUT, useNativeDriver: true }).start(); }, [board, bv]);

  /** Something interrupted a coin in the air: drop its sound and show the saved number at once. */
  const settle = useCallback(() => {
    hush();
    if (!busy.current) return;
    timers.current.forEach(clearTimeout); timers.current = [];
    busy.current = false;
    const out = called();
    setLeaving(null); setFresh(false); setCoin(out.at(-1) ?? null); setHung(out.length); setSeen(out.length); words.setValue(1);
  }, [words]);
  const next = useCallback(() => {
    const now = useApp.getState();
    if (busy.current || now.pending || now.route !== 'call' || AppState.currentState !== 'active') return;
    const old = called().at(-1) ?? null, first = old === null, n = draw(); // saved before it is shown or spoken
    if (n === null) { if (now.s.mode === 'auto') setPaused(true); return; } // could not be saved: nothing was called
    busy.current = true;
    const total = called().length, later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
    timers.current = [];
    setNote(false); setSewn(0); hush();
    sfx('rattle'); buzz('light');
    shake.setValue(0); Animated.timing(shake, { toValue: 1, duration: 300, easing: Easing.linear, useNativeDriver: true }).start();
    Animated.timing(words, { toValue: 0, duration: 160, useNativeDriver: true }).start();
    setLeaving(old); setCoin(null); setFresh(true);
    later(still ? 0 : 240, () => setCoin(n));
    later(440, () => { setLeaving(null); setHung(total); });
    later(still ? 60 : 640, () => {
      sfx('land'); buzz('medium');
      sayNumber(n, first ? [fixedClip('start', useApp.getState().s.lang)] : []);
      setSeen(total);
      Animated.timing(words, { toValue: 1, duration: 320, easing: OUT, useNativeDriver: true }).start();
    });
    later(950, () => { busy.current = false; });
  }, [shake, words]);

  // Auto-call. It waits for the voice to finish, so a long fun name is never cut off.
  const auto = s.mode === 'auto' && !paused && !sheet && seen > 0 && seen < 90 && seen === idx;
  useEffect(() => {
    if (!auto) { setSewn(0); setLeft(0); return; }
    const t0 = Date.now(), ms = s.speed * 1000;
    const tick = () => {
      const gone = Date.now() - t0;
      setSewn(Math.min(STITCHES, Math.floor((gone / ms) * STITCHES))); setLeft(Math.max(1, Math.ceil((ms - gone) / 1000)));
      if (gone >= ms && (!talking() || gone > ms + 8000)) { clearInterval(id); next(); }
    };
    const id = setInterval(tick, 200);
    tick();
    return () => clearInterval(id);
  }, [auto, seen, s.speed, next]);
  // A phone call or a locked screen pauses the game; it opens again on the same number.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a !== 'active') { settle(); if (useApp.getState().s.mode === 'auto' && called().length) setPaused(true); } });
    return () => sub.remove();
  }, [settle]);

  if (!game) return null;
  const out = game.order.slice(0, seen), last = out.at(-1), wordOf = (n: number) => (s.lang === 'en' ? [en(n)] : s.lang === 'hi' ? [HI[n - 1]] : [en(n), HI[n - 1]]);
  const nick = last && s.nick && s.lang !== 'hi' ? NICK[last - 1] : '';
  const garH = small ? 92 : 112, bloom = small ? 58 : 68;
  const slot = (i: number): [number, number] => { const u = [0.123, 0.31, 0.5, 0.69, 0.877][i]; return [u * W, 30 + Math.sin(u * Math.PI) * (small ? 34 : 42)]; };
  const hanging = game.order.slice(Math.max(0, hung - 6), Math.max(0, hung - 1)).reverse();
  const c = Math.round(area.w ? (land ? Math.min(area.h * 1.36, area.w * 1.04) : Math.max(120, Math.min(area.w - 56, area.h - (small ? 104 : 128), 330))) : 0);
  const mini = small ? 76 : 98, showBoard = board && !land;
  const [label, sub] = idx >= 90 ? [t('allDone'), t('seeWinners')] : paused ? [t('carryOn')] : s.mode === 'auto' && idx ? [t('pause'), left ? t('nextIn', { n: left }) : t('calling')] : [t(idx ? 'next' : 'firstNumber')];
  const onBag = () => {
    if (busy.current && !(s.mode === 'auto' && !paused)) return;
    if (idx >= 90) return finish();
    if (paused) { setNote(false); return setPaused(false); }
    if (s.mode === 'auto' && idx) { settle(); return setPaused(true); }
    next();
  };
  const onClaim = () => { if (idx < 4) return notify(t('tooEarly')); settle(); if (s.mode === 'auto') setPaused(true); go('claim'); };
  const again = () => { if (last) sayNumber(last); else notify(t('noNumber')); };
  const bag = <Bag width={land ? 196 : Math.min(W - 40 - 164 + 16, 236)} hues={HALDI_BAG} label={label} sub={sub} onPress={onBag} fill={1 - 0.16 * (seen / 90)} done={sewn} shake={shake} size={small ? 17 : 19} />;
  const stage = (
    // The key makes it measure itself again when the phone turns.
    <View key={land ? 'land' : 'up'} style={{ flex: 1, overflow: land ? 'hidden' : 'visible' }} onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setArea({ w, h }); }}>
      {c ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: (area.w - c) / 2, top: land ? (area.h - c) / 2 : 0, width: c, height: c, zIndex: 2, transform: land ? [] : [
          { translateX: bv.interpolate({ inputRange: [0, 1], outputRange: [0, 14 + mini / 2 - area.w / 2] }) }, { translateY: bv.interpolate({ inputRange: [0, 1], outputRange: [0, (mini - c) / 2] }) }, { scale: bv.interpolate({ inputRange: [0, 1], outputRange: [1, mini / c] }) }] }}>
          {leaving ? <Leaving n={leaving} c={c} plain={showBoard || land || still} to={[slot(0)[0] - W / 2, slot(0)[1] - garH - c / 2]} /> : null}
          {coin ? <Coin key={coin} n={coin} c={c} fresh={fresh} room={land} from={land ? area.h * 0.6 : area.h - 60} /> : null}
        </Animated.View>
      ) : null}
      {!coin && !leaving && idx === 0 && !land && !showBoard ? (
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 24, right: 24, justifyContent: 'center' }}><T num size={small ? 34 : 42} center color={C.ivory}>{t('all90')}</T><T size={18} center color={C.ivory} style={{ marginTop: 8 }}>{t('ready')}</T></View>
      ) : null}
      {last && c && !land && (!note || showBoard) ? (
        <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={showBoard ? { position: 'absolute', left: mini + 28, right: 12, top: 0, height: mini, justifyContent: 'center', opacity: words } : { position: 'absolute', left: 12, right: 12, top: c + (small ? 2 : 8), opacity: words, transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
          {(paused && !showBoard ? [t('paused')] : wordOf(last)).map((x) => <T key={x} num size={showBoard ? 24 : small ? 23 : 32} lh={1.2} center={!showBoard} color={C.ivory} numberOfLines={1} adjustsFontSizeToFit>{x}</T>)}
          {showBoard ? null : <T size={small ? 15 : 18} center color={C.ivory} numberOfLines={1}>{paused ? t('lastNumber', { n: wordOf(last)[0] }) : nick}</T>}
        </Animated.View>
      ) : null}
      {note && c && !land && !showBoard ? (
        <View style={{ position: 'absolute', left: 16, right: 16, top: c + 8, backgroundColor: C.ivory, borderRadius: 18, padding: 12 }}><T num size={23} center>{t('welcome')}</T><T w={6} size={16} center>{t('nothingLost', { n: idx })}</T></View>
      ) : null}
      {showBoard ? <Board out={out} w={area.w} h={area.h - mini - 12} top={mini + 10} /> : null}
    </View>
  );
  const bg = paused ? C.raniD : C.rani;
  const sheets = (
    <>
      {sheet === 'menu' ? <Sheet title={t('menu')} onClose={() => setSheet('')}>
        <Label>{t('whoDraws')}</Label><Seg value={s.mode} onChange={(mode) => { useApp.getState().save({ mode }); if (mode === 'tap') setPaused(false); }} options={[{ v: 'tap', label: t('iTap') }, { v: 'auto', label: t('auto') }]} />
        {s.mode === 'auto' ? <SpeedPick /> : null}
        <SayPick /><CallerPick />
        <Row label={t('room')} sub={t('roomSub')} onPress={() => { setSheet(''); setBoard(false); setRoom(true); track('room_view_opened', { called: idx }); }} right={<Icon name="turn" color={C.ink} />} />
        <Row label={t('winners')} sub={game.won.length ? t('claimed', { n: game.won.length }) : t('none')} onPress={() => setSheet('winners')} />
        <Row label={t('leave')} sub={t('leaveSub')} onPress={() => { setSheet(''); go('home'); }} />
        <Row label={t('end')} onPress={() => setSheet('end')} />
        <Btn label={t('backCalling')} onPress={() => setSheet('')} style={{ marginTop: 10 }} />
      </Sheet> : null}
      {sheet === 'winners' ? <Sheet title={t('winners')} onClose={() => setSheet('')}>
        {game.won.map((w, i) => <Row key={i} label={w.name || t('noName')} sub={winName(w.k) + (w.n ? `, ${t('onN', { n: w.n })}` : '')} onPress={() => setWon(game.won.filter((_, j) => j !== i))} right={<T w={7} color={C.rani}>{t('takeBack')}</T>} />)}
        {game.won.length ? null : <T style={{ paddingBottom: 14 }}>{t('noClaims')}</T>}
        <Btn label={t('backCalling')} onPress={() => setSheet('')} style={{ marginTop: 10 }} />
      </Sheet> : null}
      {sheet === 'end' ? <Sheet title={t('endQ')} onClose={() => setSheet('')}>
        <T style={{ marginBottom: 16 }}>{t('endBody', { n: idx })}</T><Btn label={t('end')} onPress={() => { setSheet(''); finish(); }} /><Btn kind="text" label={t('keepPlaying')} onPress={() => setSheet('')} />
      </Sheet> : null}
    </>
  );
  if (land) return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: bg }}>
      {stage}
      <View style={{ width: 232 + ins.right, paddingRight: 18 + ins.right, paddingLeft: 18, paddingVertical: 12, gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
        <View style={{ flex: 1, justifyContent: 'center' }}>{last ? (paused ? [t('paused')] : wordOf(last)).map((x) => <T key={x} num size={24} center color={C.ivory} numberOfLines={1} adjustsFontSizeToFit>{x}</T>) : null}<T center color={C.ivory} size={15}>{t('of90', { n: seen })}</T></View>
        {bag}
        <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><Side wide icon="turn" label={t('turnBack')} onPress={() => setRoom(false)} dim={paused} /></View><View style={{ flex: 1 }}><Side wide light icon="hand" label={t('claim')} onPress={onClaim} /></View></View>
      </View>
      {sheets}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: ins.top }}>
      <View style={{ height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 }}>
        <Tap label={t('menu')} onPress={() => { settle(); if (s.mode === 'auto' && idx) setPaused(true); setSheet('menu'); }} style={{ height: 50, flexDirection: 'row', gap: 7, alignItems: 'center', paddingHorizontal: 10 }}><Icon name="menu" size={24} color={C.ivory} /><T w={6} color={C.ivory}>{t('menu')}</T></Tap>
        <T w={6} size={16} color={C.ivory} numberOfLines={1}><T num size={24} color={C.ivory}>{seen}</T> {t('ofCalled')}</T>
        <Tap label={t(board ? 'number' : 'board')} onPress={() => { if (!board) track('board_opened', { called: idx }); setBoard(!board); }} style={{ height: 50, flexDirection: 'row', gap: 7, alignItems: 'center', paddingHorizontal: 10 }}><Icon name={board ? 'coin' : 'board'} size={24} color={C.ivory} /><T w={6} color={C.ivory}>{t(board ? 'number' : 'board')}</T></Tap>
      </View>
      {showBoard ? <View style={{ height: 6 }} /> : (
        <View pointerEvents="none" style={{ height: garH, zIndex: 1 }}>
          <Svg width={W} height={garH} viewBox="0 0 390 112" preserveAspectRatio="none"><Path d="M-8 8Q195 92 398 8" fill="none" stroke={C.ivory} strokeWidth={2.5} /></Svg>
          {hanging.map((n, i) => { const [x, y] = slot(i); return <Bloom key={n} n={n} x={x} y={y} size={bloom} />; })}
        </View>
      )}
      {stage}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: Math.max(ins.bottom, 10) + 8, zIndex: 3 }}>
        <Side icon="say" label={t('again')} onPress={again} dim={paused} />{bag}<Side light icon="hand" label={t('claim')} onPress={onClaim} />
      </View>
      {sheets}
    </View>
  );
}

function Board({ out, w, h, top }: { out: number[]; w: number; h: number; top: number }) {
  const set = new Set(out), last = out.at(-1), cw = (w - 24) / 10, ch = Math.min(cw * 1.06, h / 9), d = Math.min(cw, ch) - 3;
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 300, delay: 90, useNativeDriver: true }).start(); }, [v]);
  return (
    <Animated.View style={{ position: 'absolute', top, left: 12, width: w - 24, flexDirection: 'row', flexWrap: 'wrap', opacity: v }}>
      {Array.from({ length: 90 }, (_, i) => i + 1).map((n) => (
        <View key={n} style={{ width: '10%', height: ch, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: n === last ? C.ivory : set.has(n) ? C.haldi : 'transparent', borderWidth: n === last ? 3 : 0, borderColor: C.ink }}>
            <T w={set.has(n) ? 8 : 5} size={Math.min(18, d * 0.52)} lh={1.2} maxFontSizeMultiplier={1} color={set.has(n) ? C.ink : '#F7B8CC'}>{n}</T>
          </View>
        </View>
      ))}
    </Animated.View>
  );
}
