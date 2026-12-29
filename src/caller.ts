import { clipsFor } from './logic';
import { speak } from './sound';
import { useApp } from './store';

/** Says a number the way the settings ask, in the chosen caller's voice. */
export function sayNumber(n: number, before: string[] = []): void {
  const { s } = useApp.getState();
  speak(s.voice, [...before, ...clipsFor(n, s)]);
}
