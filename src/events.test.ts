import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { VOICE_IDS, clean, setSink, track } from './events';

afterEach(() => setSink(null));

describe('events accept no free text', () => {
  it('drops a string that is not in the fixed list', () => {
    expect(clean('screen_view', { screen: 'home' })).toEqual({ screen: 'home' });
    expect(clean('screen_view', { screen: 'Dadi' })).toEqual({});
    expect(clean('claim_checked', { prize: 'top', ticket: 'MANGO 51 B', result: 'right' })).toEqual({ prize: 'top', result: 'right' });
  });
  it('drops text in a number or boolean, and names that are not listed', () => {
    expect(clean('ticket_made', { count: 'Dadi' })).toEqual({});
    expect(clean('ticket_made', { count: Number.NaN })).toEqual({});
    expect(clean('ticket_made', { count: 3, name: 'Dadi' })).toEqual({ count: 3 });
    expect(clean('ticket_code_opened', { ok: true, code: 'MANGO 51 B' })).toEqual({ ok: 1 });
  });
  it('drops an event that is not listed', () => {
    expect(clean('typed_name', {})).toBeNull();
    expect(clean('toString', {})).toBeNull();
  });
  it('track sends only what passed the check', () => {
    const list: unknown[] = [];
    setSink((name, params) => { list.push([name, params]); });
    // @ts-expect-error a free string is a type error too
    track('screen_view', { screen: 'Dadi' });
    track('auto_call_changed', { on: true, speed: 8 });
    expect(list).toEqual([['screen_view', {}], ['auto_call_changed', { on: 1, speed: 8 }]]);
  });
});
it('knows every caller', () => {
  const ids = [...readFileSync(new URL('./voices/index.ts', import.meta.url), 'utf8').matchAll(/^ {2}\{ id: '(\w+)'/gm)].map((m) => m[1]);
  expect(ids).toEqual([...VOICE_IDS]);
});
