// App state: the screen, the settings and the running game. Settings and game are saved on every change.
import { create } from 'zustand';
import { WINS, afterGame, alreadyWon, calledIn, newGame, nextPlayer, validGame, type Game, type Lang, type Player, type Win, type WinKey } from './logic';
import { getJSON, setJSON } from './storage';
import { showAd } from './ads';
import { askForReview } from './review';
import { hush } from './sound';

export type Route = 'first' | 'home' | 'setup' | 'settings' | 'help' | 'licences' | 'results' | 'call' | 'claim' | 'who' | 'check' | 'paper' | 'win' | 'tickets' | 'ticket' | 'code' | 'play';
export interface Arg { k?: WinKey; i?: number; code?: string; name?: string; n?: number | null; ask?: boolean; back?: boolean }

export interface Settings {
  seen: boolean;
  /** Menu language. */
  ui: 'en' | 'hi';
  lang: Lang; nick: boolean; digits: boolean; voice: string;
  mode: 'tap' | 'auto'; speed: number; wins: WinKey[];
  sheet: string | null; made: number; players: Player[]; marks: Record<string, number[]>;
  /** Games played to a real end, for the review prompt. */
  finished: number;
  /** "Remove ads" is bought. RevenueCat has the last word; this copy works offline. */
  noAds: boolean;
}
const phoneHindi = (() => { try { return Intl.DateTimeFormat().resolvedOptions().locale.startsWith('hi'); } catch { return false; } })();
const DEFAULTS: Settings = { seen: false, ui: phoneHindi ? 'hi' : 'en', lang: 'both', nick: true, digits: true, voice: '', mode: 'tap', speed: 8, wins: [...WINS], sheet: null, made: 0, players: [], marks: {}, finished: 0, noAds: false };

const settings: Settings = { ...DEFAULTS, ...getJSON<Partial<Settings>>('settings', {}) };
const saved = getJSON<unknown>('game', null);
const game: Game | null = validGame(saved) && !saved.over ? saved : null;
const waiting = !!game && game.idx > 0;

interface State {
  route: Route; arg: Arg; nonce: number;
  /** The next screen while its cloth spreads. */
  pending: { route: Route; arg: Arg } | null;
  s: Settings; game: Game | null; paused: boolean; toast: string; hadError: boolean;
  /** The store's own price text for "Remove ads". Null until the store answers, which hides the offer. */
  price: string | null;
  go: (route: Route, arg?: Arg) => void;
  arrive: () => void;
  save: (p: Partial<Settings>) => void;
  /** False when the phone could not save it; the game in memory then stays as it was. */
  setGame: (g: Game | null) => boolean;
}
export const useApp = create<State>((set, get) => ({
  // Start where the family stopped: a game in progress opens on its own number, paused.
  route: !settings.seen ? 'first' : waiting ? 'call' : 'home', arg: { back: waiting }, nonce: 0, pending: null,
  s: settings, game, paused: settings.mode === 'auto', toast: '', hadError: false, price: null,
  go: (route, arg = {}) => { hush(); set({ pending: { route, arg }, toast: '' }); },
  arrive: () => { const p = get().pending; if (p) set((s) => ({ ...p, pending: null, nonce: s.nonce + 1 })); },
  save: (p) => { const s = { ...get().s, ...p }; set({ s }); setJSON('settings', s); },
  setGame: (g) => { const ok = setJSON('game', g); if (ok) set({ game: g }); return ok; },
}));

const st = useApp.getState;
export const called = (): number[] => calledIn(st().game);
export const notify = (toast: string) => useApp.setState({ toast });
export const setPaused = (paused: boolean) => useApp.setState({ paused });

export const NO_SAVE = 'no-save'; // Toast shows it in the user's language
export function begin(): void { if (!st().setGame(newGame())) return notify(NO_SAVE); setPaused(false); st().go('call'); }
export function resume(): void { setPaused(st().s.mode === 'auto'); st().go('call', { back: true }); }
/** Takes the next number. It is saved before anybody sees or hears it; if it cannot be saved it stays in the bag. */
export function draw(): number | null {
  const g = st().game;
  if (!g || g.idx >= 90) return null;
  if (!st().setGame({ ...g, idx: g.idx + 1 })) { notify(NO_SAVE); return null; }
  return g.order[g.idx];
}
/** False when this ticket already has this prize. */
export function award(w: Win, ask = false): boolean {
  const g = st().game;
  if (!g || alreadyWon(g.won, w.k, w.code)) return false;
  st().setGame({ ...g, won: [...g.won, w] });
  st().go('win', { k: w.k, name: w.name, n: w.n, ask });
  return true;
}
export function setWon(won: Win[]): void { const g = st().game; if (g) st().setGame({ ...g, won }); }
export function finish(): void { const g = st().game; if (g) { st().setGame({ ...g, over: true }); st().go('results'); } }
/** Leaving the results: the one place an ad or the review prompt may appear, never both, and never after a game that hardly began. */
let closing = false; // a second tap while the ad opens must not count twice
export function done(): void {
  if (closing) return;
  closing = true;
  const g = st().game, home = () => { closing = false; st().setGame(null); st().go('home'); };
  if (!g || g.idx < 20) return home();
  const finished = st().s.finished + 1;
  st().save({ finished });
  if (afterGame(finished, st().hadError) === 'review') { home(); setTimeout(() => void askForReview(), 900); return; }
  if (st().s.noAds || !showAd(home)) home();
}
export function addPlayer(name: string): void {
  const { s, game: g } = st();
  // `made` only goes up, so removing a player never hands out the same ticket twice.
  const { player, sheet } = nextPlayer(name, s.sheet, s.made, g && !g.over ? g.idx : 0);
  st().save({ players: [...s.players, player], sheet, made: s.made + 1 });
}
