import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { HI, NICK, TICKET_SUM, WINS, WORDS, afterGame, alreadyWon, calledIn, cellsFor, checkClaim, clipsFor, en, finishedBy, fixedClip, makeSheet, newGame, nextPlayer, ownsNoAds, rng, showOffer, ticketFor, ticketSum, tidyCode, validGame, whyNotBought } from './logic';

describe('tickets', () => {
  // The same check runs inside the app: Settings, long press on the version line.
  it('gives the ticket that every phone already gives for a code', () => { expect(ticketSum()).toBe(TICKET_SUM); });
  it('follows the rules on every sheet the app can make', () => {
    for (const w of WORDS) for (let i = 1; i <= 99; i++) {
      const sheet = makeSheet(`${w} ${i}`), bad: string[] = [];
      if (new Set(sheet.flat(2).filter(Boolean)).size !== 90) bad.push('not 1 to 90 once');
      for (const t of sheet) {
        if (t.some((r) => r.length !== 9 || r.filter(Boolean).length !== 5)) bad.push('row');
        for (let c = 0; c < 9; c++) {
          const col = t.map((r) => r[c]).filter(Boolean);
          if (col.length < 1 || col.length > 3) bad.push('column size');
          if (col.some((n, j) => j > 0 && n <= col[j - 1])) bad.push('column order');
          if (col.some((n) => (n === 90 ? 8 : Math.floor(n / 10)) !== c)) bad.push('wrong column');
        }
      }
      expect(bad, `${w} ${i}`).toEqual([]);
    }
  });
  it('keeps codes that were already shared', () => {
    expect(ticketFor('MANGO 51 A')).toEqual([[3, 10, 0, 34, 47, 0, 0, 0, 80], [0, 0, 24, 39, 0, 54, 0, 74, 89], [4, 11, 27, 0, 0, 0, 67, 75, 0]]);
    expect(ticketFor('TABLA 7 F')).toEqual([[0, 0, 22, 33, 0, 0, 64, 75, 85], [6, 13, 0, 35, 43, 0, 69, 0, 0], [0, 15, 26, 39, 44, 58, 0, 0, 0]]);
  });
  it('reads codes the way people type them', () => {
    expect(tidyCode('  mango  51b ')).toBe('MANGO 51 B');
    for (const c of ['', 'MANGO', 'MANGO 0 A', 'MANGO 100 A', 'MANGO 51 G', 'APPLE 51 A']) expect(ticketFor(c)).toBeNull();
  });
  it('shares a sheet between six players, then starts another', () => {
    const r = rng('x'); let sheet: string | null = null; const codes: string[] = [];
    for (let i = 0; i < 7; i++) { const n = nextPlayer('P', sheet, i, 0, r); sheet = n.sheet; codes.push(n.player.code); }
    expect(codes.slice(0, 6).map((c) => c.slice(-1)).join('')).toBe('ABCDEF');
    expect(new Set(codes.slice(0, 6).map((c) => c.slice(0, -2))).size).toBe(1);
    expect(codes[6].slice(0, -2)).not.toBe(codes[0].slice(0, -2));
    expect(codes.every((c) => ticketFor(c))).toBe(true);
  });
});

describe('the draw', () => {
  it('never repeats a number', () => {
    for (let i = 0; i < 200; i++) expect(new Set(newGame().order).size).toBe(90);
  });
  it('survives being saved and opened again', () => {
    const g = { ...newGame(), idx: 23 }, back = JSON.parse(JSON.stringify(g));
    expect(validGame(back)).toBe(true);
    expect(calledIn(back)).toEqual(g.order.slice(0, 23));
  });
  it('refuses a damaged save', () => {
    const g = newGame();
    for (const bad of [null, {}, { ...g, idx: 91 }, { ...g, order: g.order.slice(1) }, { ...g, order: [...g.order.slice(1), g.order[1]] }]) expect(validGame(bad)).toBe(false);
  });
});

describe('claims', () => {
  const t = ticketFor('MANGO 51 A')!, top = cellsFor('top', t);
  it('finds the number that finished it', () => {
    expect(checkClaim('top', t, top)).toMatchObject({ ok: true, completedOn: 80, ago: 0 });
    expect(checkClaim('top', t, [...top, 1, 2])).toMatchObject({ ok: true, completedOn: 80, ago: 2 });
    expect(checkClaim('top', t, top.slice(0, 4))).toMatchObject({ ok: false, missing: [80], short: 1, completedOn: null });
  });
  it('knows the corners and early five', () => {
    expect(cellsFor('corners', t)).toEqual([3, 80, 4, 75]);
    expect(checkClaim('early', t, [3, 90, 24, 4, 89, 67, 10])).toMatchObject({ ok: true, completedOn: 67, ago: 1 });
    expect(checkClaim('early', t, [3, 24])).toMatchObject({ ok: false, short: 3 });
  });
  it('finds the finishing number on a paper ticket from taps in any order', () => {
    const called = [3, 90, 24, 4, 89, 67, 10];
    expect(finishedBy('early', [10, 67, 3, 24, 4, 89], called)).toBe(67);
    expect(finishedBy('top', [3, 24, 4, 89], called)).toBeNull();
    expect(finishedBy('corners', [3, 24, 4, 50], called)).toBeNull();
  });
  it('gives one ticket a prize once, and lets two tickets share it', () => {
    const won = [{ k: 'top' as const, name: 'Dadi', n: 80, code: 'MANGO 51 A' }, { k: 'top' as const, name: '', n: 80 }];
    expect(alreadyWon(won, 'top', 'MANGO 51 A')).toBe(true);
    expect(alreadyWon(won, 'top', 'MANGO 51 B')).toBe(false);
    expect(alreadyWon(won, 'full', 'MANGO 51 A')).toBe(false);
    expect(alreadyWon(won, 'top')).toBe(false);
  });
  it('allows every pattern once all 90 are out', () => {
    for (const k of WINS) expect(checkClaim(k, t, newGame().order).ok).toBe(true);
    expect(checkClaim('full', t, cellsFor('full', t).slice(1)).ok).toBe(false);
  });
});

describe('words and rules', () => {
  it('has a name for every number', () => {
    expect(HI.length).toBe(90); expect(new Set(HI).size).toBe(90); expect(NICK.length).toBe(90);
    expect([en(7), en(13), en(40), en(47)]).toEqual(['Seven', 'Thirteen', 'Forty', 'Forty-seven']);
  });
  it('speaks the clips the settings ask for', () => {
    expect(clipsFor(47, { lang: 'both', nick: true, digits: true })).toEqual(['nick-47', 'end-47', 'hi-47']);
    expect(clipsFor(7, { lang: 'en', nick: false, digits: true })).toEqual(['en-7']);
    expect(clipsFor(47, { lang: 'hi', nick: true, digits: true })).toEqual(['hi-47']);
  });
  it('asks for a review rarely and never with an ad or after an error', () => {
    const asks = Array.from({ length: 60 }, (_, i) => i + 1).filter((n) => afterGame(n, false) === 'review');
    expect(asks).toEqual([3, 15]);
    expect(afterGame(3, true)).toBe('ad');
  });
});

describe('voices', () => {
  // Read as text: the clip list uses require(), which only the app bundler understands.
  const src = readFileSync(new URL('./voices/index.ts', import.meta.url), 'utf8').split("{ id: '").slice(1);
  it('has every clip the game can ask for, for every caller', () => {
    const want = new Set<string>([...(['start', 'empty', ...WINS] as const).flatMap((k) => [fixedClip(k, 'en'), fixedClip(k, 'hi')])]);
    for (let n = 1; n <= 90; n++) for (const lang of ['both', 'en', 'hi'] as const) for (const nick of [true, false]) for (const digits of [true, false]) clipsFor(n, { lang, nick, digits }).forEach((c) => want.add(c));
    expect(src.length).toBe(4);
    for (const voice of src) expect([...want].filter((c) => !voice.includes(`'${c}': `))).toEqual([]);
  });
});

describe('remove ads', () => {
  it('is owned only while the store lists no_ads as active', () => {
    expect(ownsNoAds({ no_ads: { isActive: true } })).toBe(true);
    for (const x of [{}, { premium: {} }, { NO_ADS: {} }]) expect(ownsNoAds(x)).toBe(false);
  });
  it('is offered only with a price, and never to somebody who paid', () => {
    expect(showOffer('₹150.00', false)).toBe(true);
    for (const [p, owned] of [[null, false], ['', false], ['₹150.00', true], [null, true]] as const) expect(showOffer(p, owned)).toBe(false);
  });
  it('tells a cancelled, a pending and a failed payment apart', () => {
    expect([{ userCancelled: true }, { code: '1' }, { code: '20' }, { code: '6' }, { code: '10' }, {}].map(whyNotBought)).toEqual(['cancelled', 'cancelled', 'pending', 'owned', 'failed', 'failed']);
  });
});
