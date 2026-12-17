import { describe, expect, it } from 'vitest';
import { ago, daysAgo, duration, monthsBetween, monthYear, num, yearsLabel } from './format';

describe('format', () => {
  it('writes small numbers in full and compacts from ten thousand', () => {
    expect(num(1284)).toBe('1,284');
    expect(num(17142)).toBe('17.1K');
    expect(num(null)).toBe('—');
  });

  it('counts months between résumé dates, open-ended to now', () => {
    expect(monthsBetween('2020-01', '2021-01')).toBe(12);
    expect(monthsBetween('2025-04', '', new Date('2026-12-17T00:00:00Z'))).toBe(20);
    expect(duration(20)).toBe('1 yr 8 mo');
    expect(duration(0)).toBe('1 mo');
  });

  it('labels a career by whole years, rounded down to five', () => {
    expect(yearsLabel('2010-01', new Date('2026-12-17T00:00:00Z'))).toBe('15+');
    expect(yearsLabel('2010-01', new Date('2030-02-01T00:00:00Z'))).toBe('20+');
    expect(yearsLabel('2020-01', new Date('2026-12-17T00:00:00Z'))).toBe('6');
  });

  it('formats résumé months and recency', () => {
    expect(monthYear('2022-01')).toBe('Jan 2022');
    expect(monthYear('')).toBe('Present');
    expect(daysAgo(0)).toBe('today');
    expect(daysAgo(21)).toBe('3 weeks ago');
    expect(daysAgo(null)).toBe('no recent commits');
    expect(ago('2026-12-17T08:00:00Z', new Date('2026-12-17T11:00:00Z'))).toBe('3 hours ago');
  });
});
