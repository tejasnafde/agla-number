// The ONE list of analytics events. Add an event here before you track it.
// A value is a number, a boolean, or a word from a fixed list, so text a person typed cannot be sent.
// This file has no native imports. telemetry.ts sends the events.

const NUM = 'number' as const;
const BOOL = 'boolean' as const;
type Kind = typeof NUM | typeof BOOL | readonly string[];

// --- This app's lists. The reasons for each event are in docs/events.md. ---
export const SCREENS = ['first', 'home', 'setup', 'settings', 'help', 'licences', 'results', 'call', 'claim', 'who', 'check', 'paper', 'win', 'tickets', 'ticket', 'code', 'play'] as const;
const MODE = ['tap', 'auto'] as const;
/** The callers (a test checks this against voices/index.ts). */
export const VOICE_IDS = ['asha', 'kamla', 'kabir', 'bunty'] as const;
export const AD_PLACEMENTS = ['after_game'] as const;
const APP_EVENTS = {
  game_started: { mode: MODE, 'speed?': NUM, voice: VOICE_IDS, say: ['both', 'en', 'hi'], menus: ['en', 'hi'], prizes: NUM, tickets: ['0', '1-6', '7+'] },
  game_resumed: { called: NUM, from: ['app', 'home'] },
  game_finished: { called: NUM, wins: NUM, mode: MODE },
  game_abandoned: { called: NUM, how: ['ended', 'replaced'] },
  auto_call_changed: { on: BOOL, speed: NUM },
  voice_chosen: { voice: VOICE_IDS },
  language_chosen: { what: ['menus', 'say'], value: ['both', 'en', 'hi'] },
  room_view_opened: { called: NUM },
  board_opened: { called: NUM },
  ticket_made: { count: NUM },
  ticket_share_opened: {},
  ticket_code_opened: { ok: BOOL },
  claim_checked: { prize: ['early', 'corners', 'top', 'middle', 'bottom', 'full'], ticket: ['app', 'paper'], result: ['right', 'wrong', 'late'] },
} as const;

// --- The same in every app. ---
const EVENTS = {
  app_open: {},
  screen_view: { screen: SCREENS },
  ad_shown: { placement: AD_PLACEMENTS },
  ad_failed: { placement: AD_PLACEMENTS, at: ['load', 'show'] },
  ad_closed: { placement: AD_PLACEMENTS },
  noads_started: { from: ['settings', 'results'] },
  noads_bought: {},
  noads_pending: {},
  noads_cancelled: {},
  noads_failed: { step: ['buy', 'restore'], reason: ['error', 'not_owned'] },
  noads_restored: {},
  feedback_opened: {},
  problem_report_opened: {},
  review_prompt_asked: {},
  error_shown: { screen: SCREENS },
  ...APP_EVENTS,
} as const satisfies Record<string, Record<string, Kind>>;

type ValueOf<K> = K extends typeof NUM ? number : K extends typeof BOOL ? boolean : K extends readonly (infer S)[] ? S : never;
type ParamsOf<S> =
  & { [K in keyof S as K extends `${string}?` ? never : K]: ValueOf<S[K]> }
  & { [K in keyof S as K extends `${infer N}?` ? N : never]?: ValueOf<S[K]> };

export type Screen = (typeof SCREENS)[number];
export type VoiceId = (typeof VOICE_IDS)[number];
export type EventName = keyof typeof EVENTS;
export type EventParams<E extends EventName> = ParamsOf<(typeof EVENTS)[E]>;
type EventArgs<E extends EventName> = keyof (typeof EVENTS)[E] extends never ? [] : [EventParams<E>];

/**
 * The check at run time, behind the types: only listed names and values pass, anything else is dropped.
 * Null for an event that is not in the list. Booleans become 1 or 0, since Analytics takes only numbers and text.
 */
export function clean(name: string, params: unknown): Record<string, string | number> | null {
  if (!Object.hasOwn(EVENTS, name)) return null;
  const spec = (EVENTS as Record<string, Record<string, Kind>>)[name] ?? {};
  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries((params ?? {}) as Record<string, unknown>)) {
    const kind: Kind | undefined = spec[key] ?? spec[`${key}?`];
    if (kind === NUM && typeof value === 'number' && Number.isFinite(value)) out[key] = value;
    else if (kind === BOOL && typeof value === 'boolean') out[key] = value ? 1 : 0;
    else if (typeof kind === 'object' && typeof value === 'string' && kind.includes(value)) out[key] = value;
  }
  return out;
}

type Sink = (name: EventName, params: Record<string, string | number>) => void;
let sink: Sink | null = null;
export function setSink(s: Sink | null): void {
  sink = s;
}

export function track<E extends EventName>(name: E, ...args: EventArgs<E>): void {
  const params = clean(name, (args as readonly unknown[])[0]);
  if (!params || !sink) return;
  try {
    sink(name, params);
  } catch {
    // analytics must never break the app
  }
}
