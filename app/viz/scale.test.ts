import { describe, expect, it } from 'vitest';
import { hash01, niceScale, sparseIndexes, tickLabel } from './scale';

describe('scale', () => {
  it('rounds an axis up to clean ticks', () => {
    expect(niceScale(959)).toEqual({ max: 1000, step: 250, ticks: [0, 250, 500, 750, 1000] });
    expect(niceScale(94).ticks).toEqual([0, 25, 50, 75, 100]);
    expect(niceScale(7).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(niceScale(0).ticks).toEqual([0, 1]);
  });

  it('labels ticks in one style per axis', () => {
    expect(tickLabel(1000, 2000)).toBe('1,000');
    expect(tickLabel(10000, 20000)).toBe('10K');
    expect(tickLabel(0, 20000)).toBe('0');
  });

  it('thins x labels to fit and always keeps the last', () => {
    expect([...sparseIndexes(15, 300, 48)].sort((a, b) => a - b)).toEqual([2, 5, 8, 11, 14]);
    expect(sparseIndexes(5, 600, 48).size).toBe(5);
  });

  it('hashes a name to the same fraction every time', () => {
    expect(hash01('it-journey')).toBe(hash01('it-journey'));
    expect(hash01('it-journey')).not.toBe(hash01('it-journey', 1));
    expect(hash01('x')).toBeGreaterThanOrEqual(0);
    expect(hash01('x')).toBeLessThan(1);
  });
});
