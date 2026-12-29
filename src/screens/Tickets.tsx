// Tickets: make, share as a picture, type a code, play on this phone.
import * as Sharing from 'expo-sharing';
import React, { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { BRAND } from '../brand';
import { Flower } from '../draw';
import { t, winName } from '../i18n';
import { WINS, checkClaim, makeSheet, ticketFor, tidyCode } from '../logic';
import { buzz, sfx } from '../sound';
import { addPlayer, notify, useApp } from '../store';
import { C } from '../theme';
import { Btn, Field, Head, Rise, Screen, Scroll, Sheet, T, Tap, Ticket } from '../ui';

/** Shows the exact picture first, then opens the phone's share sheet with it. */
export function PictureSheet({ onClose, title, children }: { onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<ComponentRef<typeof View>>(null), busy = useRef(false);
  const send = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
    } catch { onClose(); notify(t('noShare')); }
    busy.current = false;
  };
  return (
    <Sheet title={t('pictureSent')} onClose={onClose}>
      <View ref={ref} collapsable={false} style={{ backgroundColor: C.rani, padding: 16, borderRadius: 18 }}>
        <T num size={25} color={C.ivory} style={{ marginBottom: 8 }}>{t('tambolaNight')}</T>{children}
      </View>
      <Btn label={t('sharePicture')} onPress={() => void send()} style={{ marginTop: 14 }} /><Btn kind="text" label={t('close')} onPress={onClose} />
    </Sheet>
  );
}

export function Tickets() {
  const players = useApp((x) => x.s.players), go = useApp((x) => x.go), [name, setName] = useState(''), list = useRef<ComponentRef<typeof ScrollView>>(null);
  const add = () => { const n = name.trim(); if (!n) return; addPlayer(n); setName(''); sfx('tap'); setTimeout(() => list.current?.scrollToEnd({ animated: true }), 120); };
  return (
    <Screen bg={C.pista} banner>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Head title={t('tickets')} onBack={() => go('home')} />
        {players.length ? (
          <>
            <T w={6} size={15} style={{ marginBottom: 8 }}>{t('setNote')}</T>
            <ScrollView ref={list} style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 12 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {players.map((p, i) => <Rise key={p.code} i={i}><Tap label={`${p.name}, ${p.code}`} onPress={() => go('ticket', { i })}><Ticket t={ticketFor(p.code)!} name={p.name} code={p.code} i={i} sm /></Tap></Rise>)}
            </ScrollView>
          </>
        ) : (
          <Scroll style={{ flexGrow: 1, justifyContent: 'center' }}>
            <Rise style={{ width: 250, alignSelf: 'center', marginBottom: 22, transform: [{ rotate: '-3deg' }] }}><Ticket t={makeSheet('MANGO 51')[0]} name="Dadi" code="MANGO 51 A" sm /></Rise>
            <Rise i={1}><T num size={32} center>{t('noTickets')}</T><T size={17} center style={{ marginTop: 6 }}>{t('noTicketsBody')}</T></Rise>
          </Scroll>
        )}
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 8 }}>
          <Field style={{ flex: 1 }} value={name} onChangeText={setName} maxLength={18} placeholder={t('playerName')} accessibilityLabel={t('playerName')} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" />
          <Btn label={t('add')} onPress={add} style={{ width: 100 }} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

export function OneTicket() {
  const { i = 0 } = useApp((x) => x.arg), s = useApp((x) => x.s), p = s.players[i], save = useApp((x) => x.save), go = useApp((x) => x.go), [share, setShare] = useState(false);
  if (!p) return <Screen bg={C.pista}><Head title={t('tickets')} onBack={() => go('tickets')} /></Screen>;
  const ticket = <Ticket t={ticketFor(p.code)!} name={p.name} code={p.code} i={i} />;
  return (
    <Screen bg={C.pista}>
      <Head title={p.name} onBack={() => go('tickets')} />
      <Scroll>
        <Rise>{ticket}</Rise>
        <Rise i={1}><T size={17} style={{ marginVertical: 16 }}>{t('otherPhone', { code: p.code })}</T></Rise>
        <Rise i={2} style={{ gap: 10 }}>
          <Btn label={t('sharePic')} onPress={() => setShare(true)} />
          <Btn kind="line" label={t('playHere')} onPress={() => go('play', { code: p.code, name: p.name, i, back: true })} />
          <Btn kind="text" label={t('remove')} onPress={() => { const marks = { ...s.marks }; delete marks[p.code]; save({ players: s.players.filter((_, j) => j !== i), marks }); go('tickets'); }} />
        </Rise>
      </Scroll>
      {share ? <PictureSheet title={p.name} onClose={() => setShare(false)}>{ticket}<T size={14} color={C.ivory} style={{ marginTop: 10 }}>{t('pictureNote', { app: BRAND.name })}</T></PictureSheet> : null}
    </Screen>
  );
}

export function Code() {
  const go = useApp((x) => x.go), [v, setV] = useState(''), [bad, setBad] = useState(false);
  const open = () => { const code = tidyCode(v); if (code) go('play', { code }); else { setBad(true); buzz('error'); } };
  return (
    <Screen bg={C.pista}>
      <Head title={t('codeTitle')} onBack={() => go('home')} />
      <Rise><T size={18} style={{ marginBottom: 14 }}>{t('codeBody')}</T></Rise>
      <Rise i={1}>
        <Field value={v} onChangeText={(x) => { setV(x); setBad(false); }} autoCapitalize="characters" maxLength={20} placeholder="MANGO 51 B" accessibilityLabel={t('codeTitle')} onSubmitEditing={open} returnKeyType="go" />
        {bad ? <T w={7} color={C.raniD} style={{ marginTop: 10 }} accessibilityLiveRegion="polite">{t('codeBad')}</T> : null}
        <Btn label={t('getTicket')} onPress={open} style={{ marginTop: 12 }} />
      </Rise>
    </Screen>
  );
}

export function Play() {
  const { code = 'MANGO 51 A', name, i = 0, back } = useApp((x) => x.arg), marks = useApp((x) => x.s.marks), save = useApp((x) => x.save), go = useApp((x) => x.go);
  const mine = marks[code] ?? [], g = ticketFor(code)!, done = [...WINS].reverse().filter((k) => checkClaim(k, g, mine).ok), won = done[0] === 'full' ? done.slice(0, 1) : done;
  const tap = (n: number) => { const next = mine.includes(n) ? mine.filter((x) => x !== n) : [...mine, n]; sfx('tap'); buzz(next.length > mine.length ? 'medium' : 'light'); save({ marks: { ...marks, [code]: next } }); };
  return (
    <Screen bg={C.pista}>
      <Head title={name || t('myTicket')} onBack={() => (back ? go('ticket', { i }) : go('home'))} />
      <Scroll>
        <Rise>
          <Ticket t={g} name={t('tapCalled')} code={code} i={'ABCDEF'.indexOf(code.slice(-1))} cell={(n) => {
            const on = mine.includes(n);
            return (
              <Tap label={`${n}`} state={{ selected: on }} onPress={() => tap(n)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {on ? <View style={{ position: 'absolute', transform: [{ rotate: `${((n * 37) % 50) - 25}deg` }] }}><Flower size={52} stamp /></View> : null}
                <T w={on ? 8 : 7} size={22} maxFontSizeMultiplier={1}>{n}</T>
              </Tap>
            );
          }} />
        </Rise>
        <View accessibilityLiveRegion="polite" style={{ marginTop: 20 }}>
          {won.length ? <><T num size={42} color={C.rani}>{t('shoutOut')}</T><T size={18}>{t('byMarks', { w: won.map(winName).join(', ') })}</T></> : <T w={6} size={18}>{mine.length ? t('marked', { n: mine.length }) : t('nothing')}</T>}
        </View>
      </Scroll>
      <T size={15}>{t('listen')}</T>
    </Screen>
  );
}
