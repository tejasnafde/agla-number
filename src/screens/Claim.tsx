// A claim: what was shouted, whose ticket, the check, and the win.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Haar, Icon } from '../draw';
import { track } from '../events';
import { t, winHow, winName, type Key } from '../i18n';
import { NEED, WINS, checkClaim, finishedBy, fixedClip, ticketFor, type WinKey } from '../logic';
import { buzz, sfx, speak, type Sfx } from '../sound';
import { award, called, finish, notify, setPaused, setWon, useApp } from '../store';
import { C } from '../theme';
import { Btn, Field, Head, Rise, Screen, Scroll, T, Tap, Ticket, useSmall } from '../ui';
import { PatCard, Pairs } from './Home';

const toCall = () => useApp.getState().go('call');

export function Claim() {
  const s = useApp((x) => x.s), game = useApp((x) => x.game), go = useApp((x) => x.go);
  if (!game) return null;
  return (
    <Screen bg={C.teal}>
      <Head title={t('shout')} onBack={toCall} color={C.ivory} />
      <T w={6} color={C.ivory} style={{ marginBottom: 12 }}>{t('pausedAt', { n: called().at(-1) ?? '' })}</T>
      <Scroll><Pairs list={WINS.filter((k) => s.wins.includes(k)).map((k) => {
        const w = game.won.filter((x) => x.k === k);
        return <PatCard key={k} k={k} tone={w.length ? 'won' : 'on'} sub={w.length ? t('wonBy', { n: w.map((x) => x.name || t('someone')).join(', ') }) : winHow(k)} onPress={() => go('who', { k })} />;
      })} /></Scroll>
      <Btn kind="line" color={C.ivory} label={t('falseAlarm')} onPress={toCall} />
    </Screen>
  );
}

export function Who() {
  const players = useApp((x) => x.s.players), k = useApp((x) => x.arg.k) ?? 'top', go = useApp((x) => x.go);
  const box = { flexDirection: 'row', alignItems: 'center', minHeight: 66, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 9 } as const;
  return (
    <Screen bg={C.teal}>
      <Head title={winName(k)} onBack={() => go('claim')} color={C.ivory} />
      <T w={6} size={18} color={C.ivory} style={{ marginBottom: 12 }}>{t('whose')}</T>
      <Scroll>
        <Rise><Tap label={t('paper')} onPress={() => go('paper', { k })} style={[box, { minHeight: 84, backgroundColor: C.ivory }]}><View style={{ flex: 1 }}><T w={7} size={20}>{t('paper')}</T><T size={15}>{t('paperSub')}</T></View><Icon name="next" color={C.ink} /></Tap></Rise>
        {players.map((p, i) => (
          <Rise key={p.code} i={i + 1}><Tap label={p.name} onPress={() => go('check', { k, i })} style={[box, { backgroundColor: C.tealD }]}><View style={{ flex: 1 }}><T w={7} size={20} color={C.ivory}>{p.name}</T><T size={15} color={C.ivory}>{p.code}{p.late ? `. ${t('lateTicket', { n: p.late })}` : ''}</T></View><Icon name="next" color={C.ivory} /></Tap></Rise>
        ))}
        {players.length ? null : <T color={C.ivory} style={{ padding: 4 }}>{t('noTicketsHere')}</T>}
      </Scroll>
    </Screen>
  );
}

/** Each number of the claim is checked in turn, with a rising note. */
export function Check() {
  const { k = 'top', i = 0 } = useApp((x) => x.arg), go = useApp((x) => x.go), p = useApp((x) => x.s.players[i]), small = useSmall();
  const v = useRef(p ? checkClaim(k, ticketFor(p.code)!, called()) : null).current;
  const out = new Set(called()), list = !v ? [] : k === 'early' ? called().filter((n) => v.cells.includes(n)).slice(0, 5) : v.cells;
  const [shown, setShown] = useState(0), nope = useRef(new Animated.Value(0)).current;
  const total = list.length + 1; // the last step is the verdict
  useEffect(() => {
    if (shown >= total) return;
    const id = setTimeout(() => {
      if (shown < list.length) sfx(out.has(list[shown]) ? (`hit${Math.min(4, Math.floor((shown * 5) / Math.max(5, list.length)))}` as Sfx) : 'miss');
      else {
        track('claim_checked', { prize: k, ticket: 'app', result: !v?.ok ? 'wrong' : v.ago ? 'late' : 'right' });
        if (v?.ok) buzz('success');
        else { buzz('error'); Animated.timing(nope, { toValue: 1, duration: 380, easing: Easing.linear, useNativeDriver: true }).start(); }
      }
      setShown(shown + 1);
    }, shown === 0 ? 350 : shown === list.length ? 260 : Math.min(230, 1500 / Math.max(1, list.length)));
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);
  if (!p || !v) return null;
  const lit = new Set(list.slice(0, shown)), ago = v.ago ?? 0, m = v.missing, verdict = shown >= total;
  const text = v.ok ? (ago > 1 ? t('lateBody', { n: v.completedOn!, ago }) : ago === 1 ? t('late1', { n: v.completedOn! }) : t('justNow', { n: v.completedOn! }))
    : k === 'early' ? t('earlyShort', { n: 5 - v.short, m: v.short }) : m.length > 4 ? t('manyLeft', { n: m.length }) : m.length > 1 ? t('areLeft', { n: m.slice(0, -1).join(', ') + t('and') + m.at(-1) }) : t('isLeft', { n: m[0] });
  return (
    <Screen bg={C.teal}>
      <Head title={winName(k)} onBack={() => go('who', { k })} color={C.ivory} />
      <Animated.View style={{ transform: [{ translateX: nope.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -7, 6, -3, 0] }) }] }}>
        <Ticket t={ticketFor(p.code)!} i={i} name={p.name} code={p.code} cell={(n) => {
          const on = lit.has(n), hit = on && out.has(n);
          return <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: hit ? C.haldi : on ? C.ivory : 'transparent', borderWidth: on && !hit ? 3 : 0, borderColor: C.rani }}><T w={on ? 8 : 7} size={22} color={on ? C.ink : '#2A0A2099'} maxFontSizeMultiplier={1}>{n}</T></View>;
        }} />
      </Animated.View>
      {verdict ? (
        <>
          <Rise delay={0} style={{ marginTop: small ? 12 : 20 }}><View accessibilityLiveRegion="assertive"><T num size={small ? 38 : 50} lh={1.12} color={C.ivory}>{t(v.ok ? 'yesWin' : 'notYet')}</T><T size={small ? 18 : 21} color={C.ivory} style={{ marginTop: 6 }}>{text}</T></View></Rise>
          <View style={{ marginTop: 'auto', gap: 10 }}>
            {v.ok ? <><Btn kind="pale" label={t(ago ? 'allow' : 'celebrate')} onPress={() => { if (!award({ k, name: p.name, n: v.completedOn, code: p.code })) notify(t('wonAlready')); }} /><Btn kind="line" color={C.ivory} label={t(ago ? 'tooLate' : 'another')} onPress={() => (ago ? toCall() : go('who', { k }))} /></>
              : <><Btn kind="pale" label={t('backCalling')} onPress={toCall} /><Btn kind="line" color={C.ivory} label={t('another')} onPress={() => go('who', { k })} /></>}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

/** Paper tickets: called numbers are yellow in the same columns as the ticket. Tapping them is optional. */
export function Paper() {
  const k = useApp((x) => x.arg.k) ?? 'top', go = useApp((x) => x.go), { width, height } = useWindowDimensions(), ins = useSafeAreaInsets();
  const [picks, setPicks] = useState<number[]>([]);
  const c = called(), out = new Set(c), bad = picks.filter((n) => !out.has(n)), last = finishedBy(k, picks, c), full = last !== null;
  const hint = `paper${k[0].toUpperCase()}${k.slice(1)}` as Key;
  const text = bad.length ? t(bad.length > 1 ? 'areLeft' : 'isLeft', { n: bad.join(', ') }) : full ? t('allTapped', { n: NEED[k], last: last! }) : picks.length ? t('someTapped', { n: picks.length, m: NEED[k] }) : t(hint);
  const h = Math.max(28, Math.min(46, (height - ins.top - ins.bottom - 268) / 11)), w = (width - 24) / 9;
  return (
    <Screen bg={C.teal}>
      <Head title={winName(k)} onBack={() => go('who', { k })} color={C.ivory} />
      <T w={6} size={17} color={C.ivory} style={{ minHeight: 48 }}>{text}</T>
      <View style={{ marginHorizontal: -8, marginTop: 8 }}>
        {Array.from({ length: 11 }, (_, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {Array.from({ length: 9 }, (_, col) => {
              const n = col * 10 + r, ok = n > 0 && n <= 90 && (col === 8 || r < 10);
              if (!ok) return <View key={col} style={{ width: w, height: h }} />;
              const on = out.has(n), pk = picks.includes(n);
              return (
                <Tap key={col} label={`${n}`} state={{ selected: pk }} onPress={() => { sfx(on ? 'hit2' : 'miss'); setPicks(pk ? picks.filter((x) => x !== n) : [...picks, n]); }} style={{ width: w, height: h, padding: 2 }}>
                  <View style={{ flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.haldi : pk ? C.ivory : 'transparent', borderWidth: pk ? 4 : on ? 0 : 1.5, borderColor: pk ? (on ? C.ivory : C.rani) : '#FFFFFF30' }}>
                    <T w={on ? 8 : 6} size={18} lh={1.2} maxFontSizeMultiplier={1} color={on ? C.ink : pk ? C.rani : '#A9CDC9'}>{n}</T>
                  </View>
                </Tap>
              );
            })}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 'auto' }}>
        <Btn style={{ flex: 1 }} kind="line" color={C.ivory} label={t('notYet')} onPress={() => { track('claim_checked', { prize: k, ticket: 'paper', result: 'wrong' }); toCall(); }} />
        <Btn style={{ flex: 1 }} kind="pale" label={t('theyHave')} onPress={() => (bad.length ? notify(t('stillIn')) : c.length < NEED[k] ? notify(t('tooFew', { n: c.length, m: NEED[k] })) : (track('claim_checked', { prize: k, ticket: 'paper', result: last !== null && last !== c.at(-1) ? 'late' : 'right' }), void award({ k, name: '', n: last }, true)))} />
      </View>
    </Screen>
  );
}

export function Win() {
  const { k = 'top', name = '', n, ask } = useApp((x) => x.arg), go = useApp((x) => x.go), { width, height } = useWindowDimensions(), small = useSmall(), ins = useSafeAreaInsets();
  const drop = useRef(new Animated.Value(0)).current, [who, setWho] = useState('');
  useEffect(() => {
    sfx('dhol'); buzz('success');
    const s = useApp.getState().s, id = setTimeout(() => speak(s.voice, s.lang === 'both' ? [fixedClip(k, 'en'), fixedClip(k, 'hi')] : [fixedClip(k, s.lang)]), 1700);
    Animated.timing(drop, { toValue: 1, duration: 1050, easing: Easing.linear, useNativeDriver: true }).start();
    return () => clearTimeout(id);
  }, [drop, k]);
  const typed = (v: string) => { setWho(v); const won = useApp.getState().game?.won ?? []; setWon(won.map((w, i) => (i === won.length - 1 ? { ...w, name: v.trim() } : w))); };
  const gh = (width * 560) / 390, on = () => { setPaused(false); toCall(); };
  const ease = Easing.bezier(0.2, 0.7, 0.3, 1);
  return (
    <View style={{ flex: 1, backgroundColor: C.genda }}>
      <Animated.View pointerEvents="none" renderToHardwareTextureAndroid style={{ position: 'absolute', top: small ? -50 : 0, transform: [{ translateY: drop.interpolate({ inputRange: [0, 0.62, 0.82, 1], outputRange: [-gh - 60, 14, -4, 0], easing: ease }) }, { rotate: drop.interpolate({ inputRange: [0, 0.62, 0.82, 1], outputRange: ['-4deg', '3deg', '-1.5deg', '0deg'] }) }] }}><Haar width={width} /></Animated.View>
      <Petals count={k === 'full' ? 34 : 20} w={width} h={height} />
      <View style={{ flex: 1, alignItems: 'center', paddingTop: ins.top + (small ? 24 : 72), paddingHorizontal: 20, paddingBottom: Math.max(ins.bottom, 14) + 4 }}>
        <View style={{ width: width * 0.6, alignItems: 'center' }}>
          <Rise delay={550}><T num size={small ? 40 : 52} lh={1.1} center accessibilityRole="header">{winName(k)}!</T></Rise>
          {ask ? <Rise delay={750} style={{ alignSelf: 'stretch', marginTop: 12 }}><Field value={who} onChangeText={typed} maxLength={18} placeholder={t('whoseName')} accessibilityLabel={t('whoseName')} style={{ textAlign: 'center', height: 56, paddingHorizontal: 8 }} /></Rise>
            : <Rise delay={750} style={{ marginTop: 10 }}><T num size={42} lh={1.12} center color="#7C0833">{name}</T></Rise>}
          <Rise delay={900} style={{ marginTop: 8 }}><T w={6} center>{n ? t('wonOn', { n }) : t('after', { n: called().length })}</T></Rise>
        </View>
        <Rise delay={1100} style={{ marginTop: 'auto', alignSelf: 'stretch', gap: 10 }}>
          {k === 'full' ? <><Btn label={t('seeWinners')} onPress={finish} /><Btn kind="line" label={t('keepCalling')} onPress={on} /></> : <><Btn label={t('carryCalling')} onPress={on} /><Btn kind="line" label={t('tie')} onPress={() => go('who', { k })} /></>}
        </Rise>
      </View>
    </View>
  );
}
const HUE = ['#FFD04A', C.rani, C.ivory, '#D6400B'];
function Petals({ count, w, h }: { count: number; w: number; h: number }) {
  const all = useRef(Array.from({ length: count }, (_, i) => ({ x: Math.random() * w, dx: (Math.random() - 0.5) * 120, ms: 2300 + Math.random() * 1700, wait: 350 + Math.random() * 900, spin: 200 + Math.random() * 220, hue: HUE[i % 4], v: new Animated.Value(0) }))).current;
  useEffect(() => { const a = Animated.parallel(all.map((p) => Animated.timing(p.v, { toValue: 1, duration: p.ms, delay: p.wait, easing: OUT_SOFT, useNativeDriver: true }))); a.start(); return () => a.stop(); }, [all]);
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>{all.map((p, i) => (
    <Animated.View key={i} style={{ position: 'absolute', left: p.x, top: -30, width: 15, height: 21, backgroundColor: p.hue, borderTopLeftRadius: 12, borderBottomRightRadius: 12, borderTopRightRadius: 3, borderBottomLeftRadius: 3, transform: [{ translateX: p.v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.dx, -p.dx * 0.4] }) }, { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, h + 60] }) }, { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin * 2}deg`] }) }] }} />
  ))}</View>;
}
const OUT_SOFT = Easing.bezier(0.3, 0.1, 0.7, 0.9);
