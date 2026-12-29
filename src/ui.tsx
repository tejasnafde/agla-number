// Shared parts of every screen.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, type StyleProp, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BANNER, useAds } from './ads';
import { Icon } from './draw';
import { t } from './i18n';
import type { Ticket as TicketT } from './logic';
import { useApp } from './store';
import { C, F, PAPER } from './theme';

export const useSmall = () => { const { width, height } = useWindowDimensions(); return Math.max(width, height) < 700; };
export const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Text. `num` is the display face for numbers and titles. */
export function T({ size = 17, w = 5, num, color = C.ink, center, style, lh, ...p }: TextProps & { size?: number; w?: 5 | 6 | 7 | 8; num?: boolean; color?: string; center?: boolean; lh?: number }) {
  // Hindi vowel signs stand above the line; Android cuts them off in a tight one.
  const hindi = /[\u0900-\u097F]/.test(String(p.children)), line = Math.max(lh ?? (num ? 1.24 : 1.36), hindi ? (num ? 1.45 : 1.6) : 0);
  return <Text maxFontSizeMultiplier={1.2} {...p} style={[{ fontFamily: num ? F.num : F[`t${w}`], fontSize: size, lineHeight: Math.round(size * line), color, includeFontPadding: false, textAlign: center ? 'center' : undefined }, style]} />;
}
/** Anything that can be pressed: it gives a little under the finger. */
export function Tap({ children, style, onPress, label, role = 'button', state, hit }: { children?: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string; role?: 'button' | 'radio' | 'switch' | 'link'; state?: { checked?: boolean; selected?: boolean }; hit?: number }) {
  return <Pressable onPress={onPress} accessibilityRole={role} accessibilityLabel={label} accessibilityState={state} hitSlop={hit} style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.97 }] }]}>{children}</Pressable>;
}
export function Btn({ label, onPress, kind = 'ink', color = C.ink, style, small }: { label: string; onPress: () => void; kind?: 'ink' | 'pale' | 'line' | 'text'; color?: string; style?: StyleProp<ViewStyle>; small?: boolean }) {
  const fg = kind === 'ink' ? C.ivory : kind === 'pale' ? C.ink : color;
  return (
    <Tap onPress={onPress} label={label} style={[{ minHeight: small ? 56 : 62, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: kind === 'ink' ? C.ink : kind === 'pale' ? C.ivory : 'transparent', borderWidth: kind === 'line' ? 2 : 0, borderColor: color }, style]}>
      <T size={small ? 18 : 20} w={7} color={fg} center lh={1.2}>{label}</T>
    </Tap>
  );
}
/** Comes up into place; `i` staggers a list. */
export function Rise({ i = 0, children, style, delay = 60 }: { i?: number; children: React.ReactNode; style?: StyleProp<ViewStyle>; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 480, delay: delay + Math.min(i, 8) * 55, easing: OUT, useNativeDriver: true }); a.start(); return () => a.stop(); }, [v, i, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}>{children}</Animated.View>;
}
export function Screen({ bg, children, banner, style }: { bg: string; children: React.ReactNode; banner?: boolean; style?: StyleProp<ViewStyle> }) {
  const ins = useSafeAreaInsets(), noAds = useApp((x) => x.s.noAds), strip = banner && !noAds;
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: ins.top + 6 }}>
      {/* Android draws edge to edge, so the window does not shrink for the keyboard: the content moves up itself. The ad strip stays under it. */}
      {/* It sets its own paddingBottom, so the room for the navigation bar is on the view inside. */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={[{ flex: 1, paddingHorizontal: 20, paddingBottom: strip ? 10 : Math.max(ins.bottom, 14) + 4 }, style]}>{children}</View>
      </KeyboardAvoidingView>
      {strip ? <Banner bottom={ins.bottom} /> : null}
    </View>
  );
}
/** A strip that is always there, ad or not, so nothing moves under a finger when an ad loads. */
function Banner({ bottom }: { bottom: number }) {
  const { mod, ready } = useAds();
  return (
    <View style={{ height: 52 + bottom, paddingBottom: bottom, alignItems: 'center', justifyContent: 'center', backgroundColor: ready ? '#ECECEC' : undefined }}>
      {ready && mod ? <mod.BannerAd unitId={BANNER} size={mod.BannerAdSize.BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: true }} /> : null}
    </View>
  );
}
export function Head({ title, onBack, color = C.ink }: { title: string; onBack: () => void; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, marginLeft: -10, marginBottom: 8 }}>
      <Tap onPress={onBack} label={t('back')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icon name="back" color={color} /></Tap>
      <T num size={29} color={color} style={{ flex: 1 }} numberOfLines={2} accessibilityRole="header" lh={1.15}>{title}</T>
    </View>
  );
}
export const Scroll = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <ScrollView style={{ flex: 1, marginHorizontal: -20 }} contentContainerStyle={[{ paddingHorizontal: 20, paddingBottom: 18 }, style]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>
);
export const Label = ({ children }: { children: string }) => <T w={7} size={17} style={{ marginTop: 12, marginBottom: 6 }}>{children}</T>;
export function Seg<V extends string | number>({ value, options, onChange }: { value: V; options: { v: V; label: string; sub?: string }[]; onChange: (v: V) => void }) {
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 6, padding: 5, borderRadius: 18, backgroundColor: '#2A0A201A', marginBottom: 8 }}>
      {options.map((o) => {
        const on = o.v === value;
        return (
          <Tap key={o.v} role="radio" state={{ checked: on }} onPress={() => onChange(o.v)} style={{ flex: 1, minHeight: 52, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, backgroundColor: on ? C.ink : 'transparent' }}>
            <T w={7} size={16} center color={on ? C.ivory : C.ink} lh={1.2}>{o.label}</T>
            {o.sub ? <T size={13} center color={on ? C.ivory : C.ink} lh={1.2}>{o.sub}</T> : null}
          </Tap>
        );
      })}
    </View>
  );
}
export function Row({ label, sub, onPress, right, on }: { label: string; sub?: string; onPress: () => void; right?: React.ReactNode; on?: boolean }) {
  const sw = on !== undefined;
  return (
    <Tap onPress={onPress} label={sub ? `${label}. ${sub}` : label} role={sw ? 'switch' : 'button'} state={sw ? { checked: on } : undefined} style={{ minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 7, borderTopWidth: 1.5, borderTopColor: '#2A0A2022' }}>
      <View style={{ flex: 1 }}><T w={6} size={17}>{label}</T>{sub ? <T size={14} style={{ opacity: 0.78 }}>{sub}</T> : null}</View>
      {sw ? <Switch on={on} /> : right ?? <Icon name="next" size={24} color={C.ink} />}
    </Tap>
  );
}
function Switch({ on }: { on: boolean }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.spring(v, { toValue: on ? 1 : 0, useNativeDriver: true, speed: 26, bounciness: 8 }).start(); }, [on, v]);
  return (
    <View style={{ width: 58, height: 34, borderRadius: 17, backgroundColor: on ? C.leaf : '#2A0A2066' }}>
      <Animated.View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', margin: 4, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 24] }) }] }} />
    </View>
  );
}
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ins = useSafeAreaInsets(), { height } = useWindowDimensions(), v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 380, easing: OUT, useNativeDriver: true }).start(); }, [v]);
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#2A0A2099', opacity: v }}><Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel={t('close')} /></Animated.View>
        <Animated.View style={{ maxHeight: height * 0.88, backgroundColor: C.ivory, borderTopLeftRadius: 30, borderTopRightRadius: 30, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [height * 0.7, 0] }) }] }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 18 }} showsVerticalScrollIndicator={false}>
            <T num size={28} style={{ marginBottom: 8 }} accessibilityRole="header">{title}</T>
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
export const Field = (p: TextInputProps) => <TextInput placeholderTextColor="#2A0A2099" maxFontSizeMultiplier={1.2} autoCorrect={false} {...p} style={[{ height: 60, minWidth: 0, borderRadius: 18, backgroundColor: C.ivory, paddingHorizontal: 18, fontFamily: F.t7, fontSize: 20, color: C.ink }, p.style]} />;

/** A paper ticket. `cell` replaces the plain number, for checks and for marking. */
export function Ticket({ t: g, i = 0, name, code, sm, cell }: { t: TicketT; i?: number; name: string; code: string; sm?: boolean; cell?: (n: number) => React.ReactNode }) {
  const { width } = useWindowDimensions(), paper = PAPER[i % 6], h = sm ? 26 : 50;
  const big = Math.min(22, Math.round(width / 19)); // two digits must fit a cell of the shared picture on a 320 point iPhone
  return (
    <View style={{ borderRadius: 14, padding: sm ? 9 : 10, backgroundColor: paper }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, paddingHorizontal: 3, paddingBottom: 6 }}>
        <T w={7} size={18} numberOfLines={1} style={{ flex: 1 }}>{name}</T><T w={6} size={14}>{code}</T>
      </View>
      <View style={{ backgroundColor: C.ink, padding: 1.5, gap: 1.5 }}>
        {g.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 1.5 }}>
            {row.map((n, c) => <View key={c} style={{ flex: 1, height: h, backgroundColor: paper, alignItems: 'center', justifyContent: 'center' }}>{n ? cell?.(n) ?? <T w={7} size={sm ? 15 : big} maxFontSizeMultiplier={1}>{n}</T> : <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#2A0A2017' }} />}</View>)}
          </View>
        ))}
      </View>
    </View>
  );
}
