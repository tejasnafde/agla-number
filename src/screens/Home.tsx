// First run, home and tonight's game.
import React, { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { sayNumber } from '../caller';
import { BRAND } from '../brand';
import { Icon, Pattern, RANI_BAG, Toran } from '../draw';
import { t, winHow, winName } from '../i18n';
import { WINS, type WinKey } from '../logic';
import { begin, notify, resume, useApp } from '../store';
import { C } from '../theme';
import { Btn, Head, Label, Rise, Row, Screen, Scroll, Seg, Sheet, T, Tap, useSmall } from '../ui';
import { Bag } from './Bag';
import { CallerPick, SayPick, SpeedPick, UiPick } from './Picks';

export const Hear = () => <Btn kind="pale" small label={t('hear47')} onPress={() => sayNumber(47)} style={{ marginTop: 10 }} />;

export function First() {
  const { width } = useWindowDimensions(), s = useApp((x) => x.s), save = useApp((x) => x.save), go = useApp((x) => x.go);
  return (
    <Screen bg={C.haldi}>
      <View style={{ height: width / 5.4, marginHorizontal: -20 }}><Toran width={width} /></View>
      <Scroll>
        <Rise><T num size={36} lh={1.12} accessibilityRole="header">{t('firstTitle')}</T></Rise>
        <Rise i={1}><T size={18} style={{ marginTop: 8 }}>{t('firstBody')}</T></Rise>
        <Rise i={2}><UiPick /><SayPick /></Rise>
        <Rise i={3}><CallerPick /></Rise>
        <Rise i={4}><Row label={t('nick')} sub={t('nickSub')} on={s.nick} onPress={() => save({ nick: !s.nick })} /><Hear /><T size={15} style={{ marginTop: 10 }}>{t('hearHint')}</T></Rise>
      </Scroll>
      <Btn label={t('letsPlay')} onPress={() => { save({ seen: true }); go('home'); }} />
    </Screen>
  );
}

export function Home() {
  const { width, height } = useWindowDimensions(), small = useSmall(), game = useApp((x) => x.game), go = useApp((x) => x.go), setGame = useApp((x) => x.setGame);
  const [ask, setAsk] = useState(false), waiting = game && game.idx > 0 && !game.over;
  return (
    <Screen bg={C.haldi} banner style={{ alignItems: 'center' }}>
      <View style={{ height: width / 5, width }}><Toran width={width} /></View>
      <Rise style={{ alignItems: 'center', marginTop: small ? 0 : 14 }}>
        {/* On one line the name must fit between the settings button and the same space on the left. */}
        <T num size={small ? Math.min(46, (width - 124) / 6.4) : 74} lh={small ? 1.15 : 0.98} center color={C.rani} maxFontSizeMultiplier={1} accessibilityRole="header">{small ? BRAND.name : BRAND.name.replace(' ', '\n')}</T>
        <T w={6} size={18} center>{t('tagline')}</T>
      </Rise>
      <Rise i={2} style={{ flex: 1, justifyContent: 'center' }}>
        <Bag width={Math.min(width * 0.72, height * 0.36, 320)} hues={RANI_BAG} size={small ? 18 : 23} label={t(waiting ? 'carryOn' : 'start')} sub={waiting ? t('calledLast', { n: game.idx, last: game.order[game.idx - 1] }) : undefined} onPress={() => (waiting ? resume() : go('setup'))} />
      </Rise>
      <Rise i={3} style={{ alignSelf: 'stretch', gap: 10 }}>
        <Btn small kind="line" label={t(waiting ? 'newGame' : 'makeTickets')} onPress={() => (waiting ? setAsk(true) : go('tickets'))} />
        <Btn small kind="line" label={t('haveCode')} onPress={() => go('code')} />
      </Rise>
      {/* After the title, so nothing covers it. */}
      <View style={{ position: 'absolute', right: 10, top: width / 5 }}><Tap label={t('settings')} onPress={() => go('settings')} style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}><Icon name="gear" size={30} color={C.ink} /></Tap></View>
      {ask && game ? (
        <Sheet title={t('againQ')} onClose={() => setAsk(false)}>
          <T style={{ marginBottom: 16 }}>{t('againBody', { n: game.idx })}</T>
          <Btn label={t('newGame')} onPress={() => { setAsk(false); setGame(null); go('setup'); }} /><Btn kind="text" label={t('keepSaved')} onPress={() => setAsk(false)} />
        </Sheet>
      ) : null}
    </Screen>
  );
}

/** A pattern as a card. `tone` says how it stands tonight. */
export function PatCard({ k, sub, tone = 'on', onPress }: { k: WinKey; sub: string; tone?: 'on' | 'off' | 'won'; onPress?: () => void }) {
  const box = { flex: 1, minHeight: 112, borderRadius: 20, padding: 13, gap: 8, justifyContent: 'space-between', backgroundColor: tone === 'on' ? C.ivory : tone === 'won' ? C.tealD : 'transparent', borderWidth: 2, borderColor: tone === 'off' ? '#2A0A2055' : 'transparent' } as const;
  const fg = tone === 'won' ? '#BFE3DD' : C.ink;
  const inner = <><View><T w={7} size={18} lh={1.2} color={fg}>{winName(k)}</T><T size={14} lh={1.25} color={fg}>{sub}</T></View><Pattern k={k} on={tone === 'on' ? C.rani : tone === 'won' ? C.haldi : '#2A0A2066'} off={tone === 'won' ? '#FFFFFF22' : '#2A0A2018'} /></>;
  return onPress ? <Tap label={`${winName(k)}. ${sub}`} state={{ selected: tone === 'on' }} onPress={onPress} style={box}>{inner}</Tap> : <View style={box}>{inner}</View>;
}
export const Pairs = ({ list }: { list: React.ReactNode[] }) => (
  <View style={{ gap: 10 }}>{Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => <Rise key={i} i={i} style={{ flexDirection: 'row', gap: 10 }}>{list[i * 2]}{list[i * 2 + 1] ?? <View style={{ flex: 1 }} />}</Rise>)}</View>
);

export function Setup() {
  const s = useApp((x) => x.s), save = useApp((x) => x.save), go = useApp((x) => x.go);
  return (
    <Screen bg={C.haldi}>
      <Head title={t('tonight')} onBack={() => go('home')} />
      <Scroll>
        <Label>{t('whoDraws')}</Label>
        <Seg value={s.mode} onChange={(mode) => save({ mode })} options={[{ v: 'tap', label: t('iTap') }, { v: 'auto', label: t('auto') }]} />
        {s.mode === 'auto' ? <SpeedPick /> : null}
        <SayPick /><CallerPick />
        <Label>{t('whatWin')}</Label>
        <Pairs list={WINS.map((k) => <PatCard key={k} k={k} sub={s.wins.includes(k) ? winHow(k) : t('notTonight')} tone={s.wins.includes(k) ? 'on' : 'off'} onPress={() => save({ wins: s.wins.includes(k) ? s.wins.filter((x) => x !== k) : [...s.wins, k] })} />)} />
        <View style={{ height: 12 }} />
        <Row label={t('tickets')} sub={s.players.length ? t('madeHere', { n: s.players.length }) : t('paperNote')} onPress={() => go('tickets')} />
      </Scroll>
      <Btn label={t('openBag')} onPress={() => (s.wins.length ? begin() : notify(t('chooseOne')))} />
    </Screen>
  );
}
