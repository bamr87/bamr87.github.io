// Number and date formatting shared by every page.

const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const FULL = new Intl.NumberFormat('en-US');

/** 1,284 in full under 10,000; 12.9K above (dataviz: one style per figure). */
export function num(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  return Math.abs(value) >= 10_000 ? COMPACT.format(value) : FULL.format(Math.round(value));
}

export function pct(value: number | null | undefined, digits = 0): string {
  return value == null || Number.isNaN(value) ? '—' : `${value.toFixed(digits)}%`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${num(n)} ${n === 1 ? one : many}`;
}

const DAY = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export function date(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : DAY.format(d);
}

export function shortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? iso : SHORT.format(d);
}

/** A 'YYYY-MM' résumé date → 'Jan 2020'; empty → 'Present'. */
export function monthYear(ym: string | null | undefined): string {
  if (!ym) return 'Present';
  const d = new Date(`${ym.slice(0, 7)}-01T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? ym : MONTH.format(d);
}

/** Months between two 'YYYY-MM' dates; an empty end means `now`. */
export function monthsBetween(start: string, end: string | null | undefined, now = new Date()): number {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end ? end.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}

export function duration(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y && m) return `${y} yr ${m} mo`;
  if (y) return `${y} yr`;
  return `${Math.max(1, m)} mo`;
}

/** "today", "3 days ago", "5 weeks ago" from a count of days. */
export function daysAgo(days: number | null | undefined): string {
  if (days == null) return 'no recent commits';
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 70) return `${Math.round(days / 7)} weeks ago`;
  if (days < 730) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

/** How long ago an ISO time was, for "data as of". */
export function ago(iso: string, now = new Date()): string {
  const mins = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (Number.isNaN(mins)) return '';
  if (mins < 2) return 'just now';
  if (mins < 90) return `${mins} minutes ago`;
  if (mins < 36 * 60) return `${Math.round(mins / 60)} hours ago`;
  return `${Math.round(mins / 1440)} days ago`;
}

/** "15+" from a career start: whole years, rounded down to a multiple of five once past ten. */
export function yearsLabel(startYm: string, now = new Date()): string {
  const years = Math.floor(monthsBetween(startYm, null, now) / 12);
  return years >= 10 ? `${Math.floor(years / 5) * 5}+` : String(years);
}

export const titleCase = (s: string): string => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
