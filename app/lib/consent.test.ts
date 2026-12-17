import { describe, expect, it } from 'vitest';
import { optedOutByBrowser, readChoice, writeChoice } from './consent';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('consent', () => {
  it('remembers an answer for a year and then asks again', () => {
    const s = memory();
    expect(readChoice(s)).toBeNull();
    writeChoice(s, 'denied', 1_000);
    expect(readChoice(s, 1_000 + 364 * 86_400_000)).toBe('denied');
    expect(readChoice(s, 1_000 + 366 * 86_400_000)).toBeNull();
  });

  it('treats a corrupt or foreign value as no answer', () => {
    expect(readChoice({ getItem: () => '{nope' })).toBeNull();
    expect(readChoice({ getItem: () => JSON.stringify({ choice: 'maybe', at: Date.now() }) })).toBeNull();
    expect(readChoice(null)).toBeNull();
  });

  it('honours Do Not Track and Global Privacy Control', () => {
    expect(optedOutByBrowser({ doNotTrack: '1' })).toBe(true);
    expect(optedOutByBrowser({ globalPrivacyControl: true })).toBe(true);
    expect(optedOutByBrowser({ doNotTrack: null })).toBe(false);
  });
});
