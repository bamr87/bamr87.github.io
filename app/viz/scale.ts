// Axis arithmetic for the hand-drawn charts.

/** A clean upper bound and tick step for values running from zero to `max`. */
export function niceScale(max: number, ticks = 4): { max: number; step: number; ticks: number[] } {
  if (!(max > 0)) return { max: 1, step: 1, ticks: [0, 1] };
  const rough = max / ticks;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const unit = rough / pow;
  const step = (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * pow;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return { max: top, step, ticks: out };
}

/** Axis tick text: in full under 10,000, compact above; one style per axis. */
export function tickLabel(value: number, axisMax: number): string {
  if (axisMax >= 10_000) return value === 0 ? '0' : `${Math.round(value / 100) / 10}K`;
  return value.toLocaleString('en-US');
}

/** Which x labels to print so they never collide: every nth, always the last. */
export function sparseIndexes(count: number, room: number, labelWidth: number): Set<number> {
  const every = Math.max(1, Math.ceil((count * labelWidth) / Math.max(room, 1)));
  const keep = new Set<number>();
  for (let i = count - 1; i >= 0; i -= every) keep.add(i);
  return keep;
}

/** A deterministic 0..1 number from a string: stable layouts without stored coordinates. */
export function hash01(text: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100_000) / 100_000;
}
