// Effects, vibration and the caller. Voices are plain clip folders listed in src/voices: swap them there, not here.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { VOICES } from './voices';

const SFX = {
  rattle: require('../assets/sfx/rattle.wav'), land: require('../assets/sfx/land.wav'), miss: require('../assets/sfx/miss.wav'), tap: require('../assets/sfx/tap.wav'), dhol: require('../assets/sfx/dhol.wav'),
  hit0: require('../assets/sfx/hit0.wav'), hit1: require('../assets/sfx/hit1.wav'), hit2: require('../assets/sfx/hit2.wav'), hit3: require('../assets/sfx/hit3.wav'), hit4: require('../assets/sfx/hit4.wav'),
} as const;
export type Sfx = keyof typeof SFX;
const cache: Partial<Record<Sfx, AudioPlayer>> = {};
let ready = false;
function mode(): void {
  if (ready) return;
  ready = true;
  void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false }).catch(() => {});
}
export function sfx(name: Sfx): void {
  try {
    mode();
    const p = (cache[name] ??= createAudioPlayer(SFX[name]));
    void Promise.resolve(p.seekTo(0)).catch(() => {});
    p.play();
  } catch { /* sound must never break a game */ }
}
export function buzz(kind: 'light' | 'medium' | 'success' | 'error'): void {
  const skip = () => {};
  if (kind === 'success' || kind === 'error') void Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(skip);
  else void Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium).catch(skip);
}

let queue: AudioPlayer[] = [];
export const talking = (): boolean => queue.length > 0;
function drop(p: AudioPlayer): void { try { p.pause(); p.remove(); p.release(); } catch { /* already gone */ } }
export function hush(): void { const q = queue; queue = []; q.forEach(drop); }
/** Plays the clips one after another. A new call cuts off the old one. */
export function speak(voiceId: string, ids: string[]): void {
  hush();
  const clips = (VOICES.find((v) => v.id === voiceId) ?? VOICES[0])?.clips ?? {};
  try {
    mode();
    const mine: AudioPlayer[] = (queue = []);
    for (const id of ids) if (clips[id] != null) mine.push(createAudioPlayer(clips[id]));
    mine.forEach((p) => p.addListener('playbackStatusUpdate', (s) => {
      if (!s.didJustFinish || queue[0] !== p) return;
      queue = queue.slice(1);
      drop(p);
      queue[0]?.play();
    }));
    mine[0]?.play();
  } catch { hush(); }
}
