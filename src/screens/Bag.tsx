// The bag is the call button. Its sewn label says what a tap does.
import React from 'react';
import { Animated, View } from 'react-native';
import { BagArt, HALDI_BAG, Stitch } from '../draw';
import { C } from '../theme';
import { T, Tap } from '../ui';

export function Bag({ width, hues, label, sub, onPress, fill = 1, done = 0, shake, size = 20 }: { width: number; hues: typeof HALDI_BAG; label: string; sub?: string; onPress: () => void; fill?: number; done?: number; shake?: Animated.Value; size?: number }) {
  const h = (width * 206) / 260, tw = Math.round(width * 0.7), th = Math.round(h * 0.38);
  const move = shake ? [{ rotate: shake.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: ['0deg', '-3deg', '3deg', '-2deg', '0deg'] }) }, { scaleY: shake.interpolate({ inputRange: [0, 0.2, 0.45, 1], outputRange: [1, 0.97, 1.04, 1] }) }] : [];
  return (
    <Tap onPress={onPress} label={sub ? `${label}. ${sub}` : label}>
      <Animated.View style={{ width, height: h, transform: move }}>
        <BagArt width={width} hues={hues} fill={fill} />
        <View style={{ position: 'absolute', left: (width - tw) / 2, top: h * 0.43, width: tw, height: th, borderRadius: 13, backgroundColor: C.ivory, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, transform: [{ rotate: '-1.2deg' }] }}>
          <Stitch w={tw} h={th} done={done} />
          <T w={7} size={size} center lh={1.12} maxFontSizeMultiplier={1.1}>{label}</T>
          {sub ? <T w={6} size={size * 0.72} center lh={1.2} maxFontSizeMultiplier={1.1}>{sub}</T> : null}
        </View>
      </Animated.View>
    </Tap>
  );
}
