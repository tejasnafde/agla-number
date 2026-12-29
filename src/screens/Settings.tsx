// Settings with feedback, problem reports and rating; how to play; and the results of a game.
import * as Clipboard from 'expo-clipboard';
import * as Device from 'expo-device';
import React, { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { changeAdChoices, useAds } from '../ads';
import { BRAND } from '../brand';
import { Flower } from '../draw';
import { t, winHow, winName } from '../i18n';
import licences from '../licences.json';
import { TICKET_SUM, WINS, showOffer, ticketSum, type Bought } from '../logic';
import { buyNoAds, initPurchases, restoreNoAds } from '../purchases';
import { done, notify, useApp } from '../store';
import { C } from '../theme';
import { Btn, Head, Rise, Row, Screen, Scroll, T } from '../ui';
import { Hear, PatCard, Pairs } from './Home';
import { CallerPick, SayPick, UiPick } from './Picks';
import { PictureSheet } from './Tickets';

/** Opens the user's own mail app with a draft. Everything sent is visible there first. */
export function mail(kind: 'Feedback' | 'Problem'): Promise<unknown> {
  const body = kind === 'Problem' ? `${t('problemHint')}\n\n\n---\n${BRAND.name} ${BRAND.version}\n${Platform.OS} ${Platform.Version}\n${Device.modelName ?? ''}` : '';
  return Linking.openURL(`mailto:${BRAND.email}?subject=${encodeURIComponent(`[${BRAND.name}] ${kind}`)}&body=${encodeURIComponent(body)}`);
}
export function NoMail() {
  const [copied, setCopied] = useState(false);
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12 }}><T selectable size={15} style={{ flex: 1 }}>{t('noMail', { email: BRAND.email })}</T><Btn small kind="line" label={t(copied ? 'copied' : 'copy')} onPress={() => { void Clipboard.setStringAsync(BRAND.email).then(() => setCopied(true)); }} /></View>;
}
/** A long press runs the ticket check in the app's own engine, to compare two phones. English only: it is for testing. */
function Version() {
  const [sum, setSum] = useState('');
  return <T size={14} style={{ opacity: 0.75, paddingVertical: 8 }} onLongPress={() => setSum(ticketSum())}>{`${BRAND.name} ${BRAND.version}${sum ? `, tickets ${sum === TICKET_SUM ? 'OK' : 'WRONG'} ${sum}` : ''}`}</T>;
}
/** Runs a purchase or a restore, then says what happened. Nothing is said when the ads go or the user cancels. */
const shop = (act: () => Promise<Bought>, none: 'buyFailed' | 'noPurchase') => void act().then((r) => {
  if (r === 'none') notify(t(none)); else if (r === 'pending') notify(t('buyPending')); else if (r === 'failed') notify(t(none === 'noPurchase' ? 'noStore' : 'buyFailed'));
});
function AdRows() {
  const price = useApp((x) => x.price), noAds = useApp((x) => x.s.noAds);
  useEffect(() => { void initPurchases(); }, []); // asks again if the store was out of reach when the app opened
  if (noAds) return <T w={6} style={{ paddingVertical: 16, borderTopWidth: 1.5, borderTopColor: '#2A0A2022' }}>{t('adsGone')}</T>;
  if (!showOffer(price, noAds)) return null;
  return <><Row label={t('removeAds')} sub={t('removeAdsSub', { price })} onPress={() => shop(buyNoAds, 'buyFailed')} /><Row label={t('restore')} sub={t('restoreSub')} onPress={() => shop(restoreNoAds, 'noPurchase')} /></>;
}
export function Settings() {
  const s = useApp((x) => x.s), save = useApp((x) => x.save), go = useApp((x) => x.go), choices = useAds((x) => x.choices), [noMail, setNoMail] = useState(false);
  const store = Platform.OS === 'ios' ? BRAND.appStore : BRAND.play, open = (u: string) => void Linking.openURL(u).catch(() => {});
  return (
    <Screen bg={C.haldi} banner>
      <Head title={t('settings')} onBack={() => go('home')} />
      <Scroll>
        <UiPick /><SayPick /><CallerPick />
        <Row label={t('nick')} sub={t('nickSub')} on={s.nick} onPress={() => save({ nick: !s.nick })} />
        <Row label={t('digits')} sub={t('digitsSub')} on={s.digits} onPress={() => save({ digits: !s.digits })} />
        <Hear /><View style={{ height: 14 }} />
        <Row label={t('how')} onPress={() => go('help')} />
        <AdRows />
        <Row label={t('feedback')} onPress={() => void mail('Feedback').catch(() => setNoMail(true))} />
        <Row label={t('problem')} onPress={() => void mail('Problem').catch(() => setNoMail(true))} />
        {noMail ? <NoMail /> : null}
        {store ? <Row label={t('rate')} onPress={() => open(store)} /> : null}
        {choices && !s.noAds ? <Row label={t('adChoices')} onPress={() => void changeAdChoices()} /> : null}
        <Row label={t('privacy')} onPress={() => open(BRAND.privacy)} />
        <Row label={t('licences')} onPress={() => go('licences')} />
        <T size={15} style={{ paddingVertical: 12, borderTopWidth: 1.5, borderTopColor: '#2A0A2022' }}>{t('fun')}</T>
        <Version />
      </Scroll>
    </Screen>
  );
}
/** Licence texts of the packages and fonts inside the app. The list is made by scripts/licences.cjs. */
export function Licences() {
  const go = useApp((x) => x.go), [open, setOpen] = useState(-1);
  return (
    <Screen bg={C.haldi}>
      <Head title={t('licences')} onBack={() => go('settings')} />
      <Scroll>{licences.map((x, i) => <View key={x.names}><Row label={x.names} onPress={() => setOpen(open === i ? -1 : i)} />{open === i ? <T size={13} lh={1.4} style={{ paddingBottom: 14 }}>{x.text}</T> : null}</View>)}</Scroll>
    </Screen>
  );
}
export function Help() {
  const go = useApp((x) => x.go);
  return (
    <Screen bg={C.haldi}>
      <Head title={t('how')} onBack={() => go('settings')} />
      <Scroll><T size={18}>{t('help1')}</T><T size={18} style={{ marginVertical: 12 }}>{t('help2')}</T><Pairs list={WINS.map((k) => <PatCard key={k} k={k} sub={winHow(k)} />)} /><T size={18} style={{ marginTop: 14 }}>{t('help3')}</T></Scroll>
    </Screen>
  );
}
export function Results() {
  const g = useApp((x) => x.game), price = useApp((x) => x.price), noAds = useApp((x) => x.s.noAds), [share, setShare] = useState(false);
  if (!g) return null;
  const rows = (fg: string) => g.won.map((x, i) => (
    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 }}><Flower size={46} /><View style={{ flex: 1 }}><T num size={24} lh={1.18} color={fg}>{x.name || t('noName')}</T><T w={6} color={fg}>{winName(x.k)}{x.n ? `, ${t('onN', { n: x.n })}` : ''}</T></View></View>
  ));
  return (
    <Screen bg={C.haldi} banner>
      <Scroll style={{ paddingTop: 12 }}>
        <Rise><T num size={44} lh={1.15} color={C.rani} accessibilityRole="header">{t('night')}</T></Rise>
        <Rise i={1}><T num size={21} style={{ marginBottom: 10 }}>{t('cameOut', { n: g.idx })}</T></Rise>
        {g.won.length ? rows(C.ink).map((r, i) => <Rise key={i} i={i + 2}>{r}</Rise>) : <T size={18}>{t('bagWins')}</T>}
      </Scroll>
      {showOffer(price, noAds) ? <Btn kind="text" label={t('removeAdsFor', { price })} onPress={() => shop(buyNoAds, 'buyFailed')} /> : null}
      <View style={{ flexDirection: 'row', gap: 10 }}><Btn style={{ flex: 1 }} kind="line" label={t('share')} onPress={() => setShare(true)} /><Btn style={{ flex: 1 }} label={t('done')} onPress={done} /></View>
      {share ? <PictureSheet title={t('tambolaNight')} onClose={() => setShare(false)}>{g.won.length ? rows(C.ivory) : <T color={C.ivory}>{t('bagWins')}</T>}<T size={14} color={C.ivory} style={{ marginTop: 8 }}>{t('cameOut', { n: g.idx })}</T></PictureSheet> : null}
    </Screen>
  );
}
