// The site's charts, drawn by hand in SVG and HTML on the palette roles.
//
// Each follows the same rules (the dataviz skill's, recorded in docs/DATAVIZ.md):
// one hue for one series, thin marks, a hairline solid grid, values reachable
// three ways (hover, keyboard focus, and a table view of the same rows), and
// text in the text inks, never in a series colour.
import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useElementSize } from '@mantine/hooks';
import { niceScale, sparseIndexes, tickLabel } from './scale';
import classes from './Chart.module.css';

interface Tip {
  x: number;
  y: number;
  value: string;
  label: string;
}

function Tooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return (
    <div className={classes.tooltip} style={{ left: tip.x, top: tip.y }} role="status">
      <span className={classes.tooltipValue}>{tip.value}</span>
      <span className={classes.tooltipLabel}>{tip.label}</span>
    </div>
  );
}

export interface TableTwin {
  columns: [string, string];
  rows: [string, string][];
}

/** The card a chart sits in: its title, what it shows, and a switch to the same data as a table. */
export function ChartFrame({ title, subtitle, table, children }: { title: string; subtitle?: string; table?: TableTwin; children: ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  return (
    <figure className={classes.figure} aria-labelledby={id}>
      <div className={classes.head}>
        <figcaption id={id}>
          <h3 className={classes.title}>{title}</h3>
          {subtitle ? <p className={classes.subtitle}>{subtitle}</p> : null}
        </figcaption>
        {table ? (
          <button type="button" className={classes.toggle} aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
            {asTable ? 'Show chart' : 'Show table'}
          </button>
        ) : null}
      </div>
      {asTable && table ? (
        <div className={classes.tableWrap}>
          <table className={classes.table}>
            <thead><tr><th scope="col">{table.columns[0]}</th><th scope="col">{table.columns[1]}</th></tr></thead>
            <tbody>{table.rows.map(([a, b]) => <tr key={a}><th scope="row" style={{ fontWeight: 400 }}>{a}</th><td>{b}</td></tr>)}</tbody>
          </table>
        </div>
      ) : children}
    </figure>
  );
}

export interface Point {
  key: string;
  label: string;
  value: number;
  /** What the tooltip and the table say; defaults to the number. */
  text?: string;
}

const AXIS_W = 38;
const AXIS_H = 22;
const TOP = 10;

/** One series over time as columns: thin bars from one baseline, rounded at the data end. */
export function Columns({ points, height = 200, unit }: { points: Point[]; height?: number; unit: string }) {
  const { ref, width } = useElementSize();
  const [tip, setTip] = useState<Tip | null>(null);
  const [on, setOn] = useState<string | null>(null);
  const plotW = Math.max(0, width - AXIS_W);
  const plotH = height - AXIS_H - TOP;
  const scale = niceScale(Math.max(...points.map((p) => p.value), 0));
  const band = points.length ? plotW / points.length : 0;
  const bar = Math.min(24, Math.max(3, band - 2)); // a 2px surface gap at the very least
  const y = (v: number) => TOP + plotH - (v / scale.max) * plotH;
  const labels = sparseIndexes(points.length, plotW, 46);
  const show = (p: Point, i: number) => {
    setOn(p.key);
    setTip({ x: AXIS_W + band * i + band / 2, y: y(p.value), value: `${p.text ?? p.value.toLocaleString('en-US')} ${unit}`, label: p.label });
  };
  const hide = () => {
    setOn(null);
    setTip(null);
  };
  return (
    <div className={classes.plot} ref={ref} style={{ height }}>
      {width > 0 ? (
        <svg width={width} height={height} role="img" aria-label={`${unit} per day, ${points.length} days`} className={on ? classes.dim : undefined}>
          {scale.ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? classes.axis : classes.grid} x1={AXIS_W} x2={width} y1={y(t)} y2={y(t)} />
              <text className={classes.tick} x={AXIS_W - 6} y={y(t)} dy="0.32em" textAnchor="end">{tickLabel(t, scale.max)}</text>
            </g>
          ))}
          {points.map((p, i) => {
            const x = AXIS_W + band * i + (band - bar) / 2;
            const top = y(p.value);
            const h = Math.max(0, TOP + plotH - top);
            const r = Math.min(4, bar / 2, h);
            return (
              <g key={p.key}>
                <rect
                  className={classes.hit}
                  x={AXIS_W + band * i}
                  y={TOP}
                  width={band}
                  height={plotH}
                  tabIndex={0}
                  role="img"
                  aria-label={`${p.label}: ${p.text ?? p.value.toLocaleString('en-US')} ${unit}`}
                  onPointerEnter={() => show(p, i)}
                  onPointerLeave={hide}
                  onFocus={() => show(p, i)}
                  onBlur={hide}
                />
                <path className={`${classes.bar} ${on === p.key ? classes.on : ''}`} pointerEvents="none" d={`M${x},${TOP + plotH} V${top + r} Q${x},${top} ${x + r},${top} H${x + bar - r} Q${x + bar},${top} ${x + bar},${top + r} V${TOP + plotH} Z`} />
                {labels.has(i) ? <text className={classes.tick} x={AXIS_W + band * i + band / 2} y={height - 5} textAnchor="middle">{p.label}</text> : null}
              </g>
            );
          })}
        </svg>
      ) : null}
      <Tooltip tip={tip} />
    </div>
  );
}

/** One series over time as a line with a soft wash, a crosshair that snaps to the nearest day, and its end labelled. */
export function TrendLine({ points, height = 200, unit }: { points: Point[]; height?: number; unit: string }) {
  const { ref, width } = useElementSize();
  const [at, setAt] = useState<number | null>(null);
  const plotW = Math.max(0, width - AXIS_W - 46); // room for the end label
  const plotH = height - AXIS_H - TOP;
  const scale = niceScale(Math.max(...points.map((p) => p.value), 0));
  const x = (i: number) => AXIS_W + (points.length > 1 ? (i / (points.length - 1)) * plotW : plotW / 2);
  const y = (v: number) => TOP + plotH - (v / scale.max) * plotH;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const labels = sparseIndexes(points.length, plotW, 46);
  const last = points[points.length - 1];
  const hover = at == null ? null : points[at];
  const move = (clientX: number, target: SVGSVGElement) => {
    const rel = clientX - target.getBoundingClientRect().left - AXIS_W;
    setAt(Math.max(0, Math.min(points.length - 1, Math.round((rel / Math.max(plotW, 1)) * (points.length - 1)))));
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setAt((i) => Math.min(points.length - 1, (i ?? -1) + 1));
    else if (e.key === 'ArrowLeft') setAt((i) => Math.max(0, (i ?? points.length) - 1));
    else if (e.key === 'Escape') setAt(null);
    else return;
    e.preventDefault();
  };
  return (
    <div className={classes.plot} ref={ref} style={{ height }}>
      {width > 0 && points.length ? (
        <svg
          width={width}
          height={height}
          role="img"
          tabIndex={0}
          aria-label={`${unit} per day, ${points.length} days; latest ${last.value.toLocaleString('en-US')}. Use the arrow keys to read each day.`}
          onPointerMove={(e) => move(e.clientX, e.currentTarget)}
          onPointerLeave={() => setAt(null)}
          onKeyDown={key}
          onBlur={() => setAt(null)}
        >
          {scale.ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? classes.axis : classes.grid} x1={AXIS_W} x2={AXIS_W + plotW} y1={y(t)} y2={y(t)} />
              <text className={classes.tick} x={AXIS_W - 6} y={y(t)} dy="0.32em" textAnchor="end">{tickLabel(t, scale.max)}</text>
            </g>
          ))}
          <path className={classes.area} d={`${path} L${x(points.length - 1)},${TOP + plotH} L${x(0)},${TOP + plotH} Z`} />
          <path className={classes.line} d={path} />
          {points.map((p, i) => (labels.has(i) ? <text key={p.key} className={classes.tick} x={x(i)} y={height - 5} textAnchor="middle">{p.label}</text> : null))}
          {hover && at != null ? <line className={classes.crosshair} x1={x(at)} x2={x(at)} y1={TOP} y2={TOP + plotH} /> : null}
          <circle className={classes.dot} cx={x(at ?? points.length - 1)} cy={y((hover ?? last).value)} r={5} />
          {at == null ? <text className={classes.endLabel} x={x(points.length - 1) + 9} y={y(last.value)} dy="0.32em">{last.value.toLocaleString('en-US')}</text> : null}
        </svg>
      ) : null}
      <Tooltip tip={hover && at != null ? { x: x(at), y: y(hover.value), value: `${hover.text ?? hover.value.toLocaleString('en-US')} ${unit}`, label: hover.label } : null} />
    </div>
  );
}

export interface Rank {
  key: string;
  name: string;
  value: number;
  /** Printed after the number, in the secondary ink. */
  note?: string;
  to?: string;
}

/** Parts compared with each other: one bar per row on a shared baseline, largest first, one hue. */
export function RankedBars({ rows, unit, max }: { rows: Rank[]; unit: string; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className={classes.rows}>
      {rows.map((r) => (
        <li key={r.key} className={classes.row} title={`${r.name}: ${r.value.toLocaleString('en-US')} ${unit}`}>
          {r.to ? <Link className={classes.rowName} to={r.to}>{r.name}</Link> : <span className={classes.rowName}>{r.name}</span>}
          <span className={classes.rowTrack} aria-hidden>
            <span className={classes.rowBar} style={{ width: `${Math.max(0.5, (r.value / top) * 100)}%` }} />
          </span>
          <span className={classes.rowValue}>
            {r.value.toLocaleString('en-US')}
            {r.note ? <span className={classes.rowNote}> {r.note}</span> : <span className="visually-hidden"> {unit}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export interface Part {
  key: string;
  name: string;
  value: number;
  color: string;
  /** The label ink inside the fill; defaults to the status-fill ink for the current scheme. */
  ink?: string;
}

/** One whole split into parts, read at a glance: a tall bar with each share printed where it fits, and a legend of names. */
export function SegmentedBar({ parts, unit, label }: { parts: Part[]; unit: string; label: string }) {
  const { ref, width } = useElementSize();
  const total = parts.reduce((n, p) => n + p.value, 0);
  const shown = parts.filter((p) => p.value > 0);
  // A block prints its number only where it fits with padding; the legend carries the ones that did not.
  const fits = (p: Part) => (p.value / total) * width > String(p.value).length * 8 + 18;
  return (
    <div>
      <div className={classes.segments} ref={ref} role="img" aria-label={`${label}: ${shown.map((p) => `${p.name} ${p.value}`).join(', ')}`}>
        {shown.map((p) => {
          const share = p.value / total;
          return (
            <span key={p.key} className={classes.segment} style={{ flex: `${p.value} 0 0`, background: p.color, ...(p.ink ? { color: p.ink } : {}) } as CSSProperties} title={`${p.name}: ${p.value} ${unit} (${Math.round(share * 100)}%)`}>
              {fits(p) ? p.value : null}
            </span>
          );
        })}
      </div>
      <ul className={classes.legend}>
        {shown.map((p) => (
          <li key={p.key}>
            <span className={classes.swatch} style={{ background: p.color }} aria-hidden />
            {p.name}{fits(p) ? <span className="visually-hidden"> {p.value} {unit}</span> : ` (${p.value})`}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One ratio against its whole. The fill carries the value; the track is a lighter step of the same hue. */
export function Meter({ value, max = 100, label, color }: { value: number; max?: number; label: string; color?: string }) {
  const share = Math.max(0, Math.min(1, value / max));
  return (
    <div className={classes.meter} role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <span className={classes.meterFill} style={{ width: `${share * 100}%`, ...(color ? { background: color } : {}) }} />
    </div>
  );
}

/** A trend at a glance beside a figure: no axes, the current value marked. Decorative: the figure beside it says the number. */
export function Sparkline({ values, width = 96, height = 28 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const x = (i: number) => 4 + (i / (values.length - 1)) * (width - 8);
  const y = (v: number) => 4 + (1 - (v - min) / span) * (height - 8);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg className={classes.spark} width={width} height={height} aria-hidden>
      <path className={classes.sparkLine} d={d} />
      <circle className={classes.sparkNow} cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={4} />
    </svg>
  );
}
