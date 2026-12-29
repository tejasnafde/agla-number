// Game logic: no React and no phone APIs here, so tests can run it anywhere.
// Ported from design/screens.html. Changing rng, mix, WORDS or makeSheet changes every ticket code already shared.
export type Ticket = number[][]; // 3 rows of 9, 0 for a blank
export type WinKey = 'early' | 'corners' | 'top' | 'middle' | 'bottom' | 'full';
export interface Win { k: WinKey; name: string; n: number | null; /** The ticket, when it was made in the app. */ code?: string }
export interface Game { order: number[]; idx: number; won: Win[]; over: boolean }
export interface Player { name: string; code: string; late: number }

export const HI='एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे'.split(' ');
// Classic calls and Indian ones. Left out on purpose: calls about bodies, age, drink, romance or money.
export const NICK=['Top of the class','One little duck','Cup of tea','Knock at the door','High five','Hit it for six','Lucky seven','Garden gate','Nine nights of Navratri','Ten heads of Ravan','Cricket team','One dozen','Unlucky for some','Valentine\'s Day','Independence Day','Sweet sixteen','Dancing queen','Chapters of the Gita','Goodbye teens','Twenty-twenty','Key of the door','Two little ducks','Two and three, count with me','Hours in a day','Silver jubilee','Republic Day','Stars of the nakshatra','States of India','Leap year day','Month is done','New Year\'s Eve','All your teeth','All the threes','Ask for more','Jump and jive','Three dozen','More than eleven','Christmas cake','Watch your steps','Hanuman Chalisa','Time for fun','Ticket to the zoo','Up a tree','All the fours','Halfway there','Up to tricks','Year of freedom','Four dozen','One short of fifty','Half century','Tweak of the thumb','Weeks in a year','Stuck in a tree','Clean the floor','All the fives','Chhappan bhog','All the beans','Make them wait','One short of sixty','Seconds in a minute','Baker\'s bun','Tickety-boo','Tickle me','Squares on a chessboard','Stay alive','Clickety click','Stairway to heaven','Saving grace','Same upside down','Three score and ten','Bang on the drum','Six dozen','Queen bee','Candy store','Amrit Mahotsav','Seventy-six trombones','All the sevens','Heaven\'s gate','One more time','Around the world','Stop and run','Straight on through','World Cup year','Seven dozen','Staying alive','Between the sticks','Nearly in heaven','All the eights','Nearly there','Top of the house'];
export const ONES='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TENS='twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
export const en = (n: number): string => {
  const s = n < 20 ? ONES[n - 1] : TENS[Math.floor(n / 10) - 2] + (n % 10 ? '-' + ONES[(n % 10) - 1] : '');
  return s[0].toUpperCase() + s.slice(1);
};
/** Numbers that read as another number upside down: they get an underline. */
export const TURN: ReadonlySet<number> = new Set([6, 9, 16, 18, 19, 60, 61, 66, 68, 81, 86, 89, 90, 91]);

/* ---- tickets ---- */
export const WORDS='MANGO LADDU PEACOCK LOTUS PARROT JALEBI MONSOON KITE DHOL BANYAN CHAI COCONUT ELEPHANT RANGOLI SITAR TIGER GUAVA JASMINE LANTERN PICKLE RICKSHAW SAFFRON SPARROW TABLA'.split(' ');
export function rng(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (const c of str) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function mix<T>(list: readonly T[], r: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const colOf = (n: number) => (n === 90 ? 8 : Math.floor(n / 10));

/** Six tickets that use 1 to 90 once each. The same code gives the same sheet on any phone. */
export function makeSheet(code: string): Ticket[] {
  const r = rng(code), cols: number[][] = Array.from({ length: 9 }, () => []);
  for (let n = 1; n <= 90; n++) cols[colOf(n)].push(n);
  let cnt: number[][];
  for (;;) { // every column of every ticket gets 1, then share the other 36: 6 per ticket, 2 more per column at most
    cnt = Array.from({ length: 6 }, () => Array<number>(9).fill(1));
    const rest = mix(cols.flatMap((c, i) => Array<number>(c.length - 6).fill(i)), r);
    rest.forEach((c, i) => { cnt[Math.floor(i / 6)][c]++; });
    if (cnt.every((t) => t.every((x) => x <= 3))) break;
  }
  const pool = cols.map((c) => mix(c, r));
  return cnt.map((t) => {
    const need = [5, 5, 5], g: Ticket = [0, 1, 2].map(() => Array<number>(9).fill(0));
    t.map((k, c) => [k, c, r()]).sort((a, b) => b[0] - a[0] || a[2] - b[2]).forEach(([k, c]) => {
      const rows = mix([0, 1, 2], r).sort((a, b) => need[b] - need[a]).slice(0, k).sort();
      const nums = pool[c].splice(0, k).sort((a, b) => a - b);
      rows.forEach((row, i) => { g[row][c] = nums[i]; need[row]--; });
    });
    return g;
  });
}
/** "mango 51b" and "MANGO 51 B" are the same code. Null when it is not a ticket. */
export function tidyCode(code: string): string | null {
  const m = /^([A-Z]+) ?([1-9]\d?) ?([A-F])$/.exec(code.trim().toUpperCase().replace(/\s+/g, ' '));
  return m && WORDS.includes(m[1]) ? `${m[1]} ${m[2]} ${m[3]}` : null;
}
export function ticketFor(code: string): Ticket | null {
  const c = tidyCode(code);
  return c ? makeSheet(c.slice(0, -2))['ABCDEF'.indexOf(c.slice(-1))] : null;
}
/**
 * One checksum over 576 tickets: every sheet word, numbers from both ends and the middle, all six letters.
 * Two phones that show the same sum make the same ticket from the same code. If this ever differs from TICKET_SUM,
 * shared codes are broken: fix the code, do not store the new sum.
 */
export const TICKET_SUM = '2fa90b77';
export function ticketSum(): string {
  let h = 2166136261;
  for (const w of WORDS) for (const n of [1, 10, 57, 99]) for (const l of 'ABCDEF') for (const x of ticketFor(`${w} ${n} ${l}`)!.flat()) h = Math.imul(h ^ x, 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}
/** The next player's ticket. Six players share a sheet; the seventh starts a new one. */
export function nextPlayer(name: string, sheet: string | null, made: number, late: number, r: () => number = Math.random): { player: Player; sheet: string } {
  const s = !sheet || made % 6 === 0 ? `${WORDS[Math.floor(r() * WORDS.length)]} ${10 + Math.floor(r() * 89)}` : sheet;
  return { sheet: s, player: { name, code: `${s} ${'ABCDEF'[made % 6]}`, late } };
}

/* ---- the draw ---- */
/** The whole order is decided and saved at the start, so a restart cannot change or repeat a number. */
export const newGame = (r: () => number = Math.random): Game => ({ order: mix(Array.from({ length: 90 }, (_, i) => i + 1), r), idx: 0, won: [], over: false });
export const calledIn = (g: Game | null): number[] => (g ? g.order.slice(0, g.idx) : []);
/** False for a damaged save: better to start clean than to call a number twice. */
export function validGame(g: unknown): g is Game {
  const x = g as Game | null;
  return !!x && Array.isArray(x.order) && x.order.length === 90 && new Set(x.order).size === 90 && x.order.every((n) => Number.isInteger(n) && n >= 1 && n <= 90)
    && Number.isInteger(x.idx) && x.idx >= 0 && x.idx <= 90 && Array.isArray(x.won);
}

/* ---- claims ---- */
export const WINS: readonly WinKey[] = ['early', 'corners', 'top', 'middle', 'bottom', 'full'];
export const NEED: Record<WinKey, number> = { early: 5, corners: 4, top: 5, middle: 5, bottom: 5, full: 15 };
export function cellsFor(k: WinKey, t: Ticket): number[] {
  const R = t.map((r) => r.filter(Boolean));
  return k === 'top' ? R[0] : k === 'middle' ? R[1] : k === 'bottom' ? R[2] : k === 'corners' ? [R[0][0], R[0][4], R[2][0], R[2][4]] : R.flat();
}
export interface Check { ok: boolean; cells: number[]; missing: number[]; short: number; completedOn: number | null; ago: number | null }
/** `called` is in call order. completedOn is the number that finished the pattern, `ago` how many calls ago. */
export function checkClaim(k: WinKey, t: Ticket, called: readonly number[]): Check {
  const cells = cellsFor(k, t), at = cells.map((n) => called.indexOf(n)), need = k === 'early' ? 5 : cells.length;
  const hits = at.filter((i) => i >= 0).sort((a, b) => a - b), ok = hits.length >= need, i = ok ? hits[need - 1] : -1;
  return { ok, cells, missing: cells.filter((_, j) => at[j] < 0), short: Math.max(0, need - hits.length), completedOn: ok ? called[i] : null, ago: ok ? called.length - 1 - i : null };
}

/** The number that finished a claim, from the numbers a host tapped on a paper ticket. Null until there are enough. */
export function finishedBy(k: WinKey, picks: readonly number[], called: readonly number[]): number | null {
  const at = picks.map((n) => called.indexOf(n)).sort((a, b) => a - b);
  return at.length >= NEED[k] && at[0] >= 0 ? called[at[NEED[k] - 1]] : null;
}
/** One ticket wins a prize once. Different tickets may share it. */
export const alreadyWon = (won: readonly Win[], k: WinKey, code?: string): boolean => !!code && won.some((w) => w.k === k && w.code === code);

/* ---- what is spoken ---- */
export type Lang = 'both' | 'en' | 'hi';
/** Clip names for one number, in order. voice/lines.py writes the same names. */
export function clipsFor(n: number, o: { lang: Lang; nick: boolean; digits: boolean }): string[] {
  const a: string[] = [];
  if (o.lang !== 'hi') { if (o.nick) a.push(`nick-${n}`); a.push(o.digits && n > 9 ? `end-${n}` : `en-${n}`); }
  if (o.lang !== 'en') a.push(`hi-${n}`);
  return a;
}
export const fixedClip = (id: 'start' | 'empty' | WinKey, lang: Lang): string => `${lang === 'hi' ? 'hi' : 'en'}-${id}`;

/* ---- ad and review rules ---- */
/** Leaving the results of a finished game: the review prompt or the ad, never both. Rare on purpose. */
export function afterGame(finished: number, hadError: boolean): 'review' | 'ad' {
  return !hadError && (finished === 3 || finished === 15) ? 'review' : 'ad';
}

/* ---- the "remove ads" purchase ---- */
/** RevenueCat lists an entitlement as active only while it is owned, so a refund takes it away again. */
export const ownsNoAds = (active: Record<string, unknown>): boolean => Object.prototype.hasOwnProperty.call(active, 'no_ads');
/** The offer shows only with a price from the store, and only to somebody who has not paid. */
export const showOffer = (price: string | null, noAds: boolean): price is string => !!price && !noAds;
export type Bought = 'owned' | 'none' | 'cancelled' | 'pending' | 'failed';
/** What an error from the store means. The codes are RevenueCat's: 1 cancelled, 6 already owned, 20 payment still pending. */
export function whyNotBought(e: { code?: string; userCancelled?: boolean | null }): Bought {
  if (e.userCancelled || e.code === '1') return 'cancelled';
  return e.code === '6' ? 'owned' : e.code === '20' ? 'pending' : 'failed';
}
