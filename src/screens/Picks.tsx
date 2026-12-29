// Choices that appear in more than one place: menu language, spoken language, speed and the caller.
import React from 'react';
import { ScrollView } from 'react-native';
import { sayNumber } from '../caller';
import { t } from '../i18n';
import { useApp } from '../store';
import { C } from '../theme';
import { Label, Seg, T, Tap } from '../ui';
import { VOICES } from '../voices';

export const UiPick = () => { const ui = useApp((x) => x.s.ui), save = useApp((x) => x.save); return <><Label>{t('menusIn')}</Label><Seg value={ui} onChange={(v) => save({ ui: v })} options={[{ v: 'en', label: 'English' }, { v: 'hi', label: 'हिन्दी' }]} /></>; };
export const SayPick = () => { const lang = useApp((x) => x.s.lang), save = useApp((x) => x.save); return <><Label>{t('sayIn')}</Label><Seg value={lang} onChange={(v) => save({ lang: v })} options={[{ v: 'both', label: t('both') }, { v: 'en', label: 'English' }, { v: 'hi', label: 'हिन्दी' }]} /></>; };
export const SpeedPick = () => { const speed = useApp((x) => x.s.speed), save = useApp((x) => x.save); return <Seg value={speed} onChange={(v) => save({ speed: v })} options={[{ v: 12, label: t('slow'), sub: t('secs', { n: 12 }) }, { v: 8, label: t('easy'), sub: t('secs', { n: 8 }) }, { v: 5, label: t('quick'), sub: t('secs', { n: 5 }) }]} />; };
/** Tap a name to hear that caller say 47. */
export function CallerPick() {
  const s = useApp((x) => x.s), save = useApp((x) => x.save), cur = VOICES.some((v) => v.id === s.voice) ? s.voice : VOICES[0].id;
  return (
    <>
      <Label>{t('who')}</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginBottom: 8 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {VOICES.map((v) => {
          const on = v.id === cur, fg = on ? C.ivory : C.ink;
          return (
            <Tap key={v.id} role="radio" state={{ checked: on }} onPress={() => { save({ voice: v.id }); sayNumber(47); }} style={{ minHeight: 62, borderRadius: 18, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: on ? C.ink : '#2A0A201A' }}>
              <T num size={20} color={fg}>{s.ui === 'hi' ? v.nameHi : v.name}</T><T size={13.5} color={fg} lh={1.25}>{s.ui === 'hi' ? v.aboutHi : v.about}</T>
            </Tap>
          );
        })}
      </ScrollView>
    </>
  );
}
