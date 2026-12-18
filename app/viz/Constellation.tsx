// The fleet as a constellation: one star per repository, clustered by what it
// is, around the hub that runs them. A star's size is its commits in the last
// thirty days and its shade is how busy that makes it (one hue, five ordered
// steps); a repo committed to today pulses. Every star is a link to its page,
// and hovering or focusing one names it. The list under /projects/ is the
// same data as rows, for anyone who would rather read than aim.
import { useMemo, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { useElementSize } from '@mantine/hooks';
import type { Group, Project } from '../data/types';
import { ACTIVITY_LABELS, HEALTH_LABEL } from '../lib/fleet';
import { daysAgo } from '../lib/format';
import { layout, type Star } from './constellation';
import { hash01 } from './scale';
import classes from './Constellation.module.css';

/** Group names short enough to sit under a cluster on a phone. */
const SHORT: Record<string, string> = { platform: 'Platform', zer0: 'zer0', sites: 'Sites', knowledge: 'Learning', ai: 'AI apps', agents: 'Agents', business: 'Business', devtools: 'Dev tools', games: 'Games', related: 'Related', forks: 'Forks' };

interface Props {
  projects: Project[];
  groups: Group[];
  hubName: string;
}

export function Constellation({ projects, groups, hubName }: Props) {
  const { ref, width } = useElementSize();
  const navigate = useNavigate();
  const [on, setOn] = useState<Star | null>(null);
  const sky = useMemo(() => (width > 0 ? layout(projects, groups, width, hubName) : null), [projects, groups, width, hubName]);
  const narrow = width < 640;

  const star = (s: Star, isHub = false) => {
    const name = s.project.name;
    const style = {
      '--period': `${7 + hash01(name) * 7}s`,
      '--delay': `${-hash01(name, 1) * 6}s`,
      '--dx': `${(hash01(name, 2) - 0.5) * 7}px`,
      '--dy': `${(hash01(name, 3) - 0.5) * 7}px`,
    } as CSSProperties;
    const href = `/projects/${s.project.slug}/`;
    return (
      <a
        key={name}
        href={href}
        className={classes.star}
        data-on={on?.project.name === name}
        data-group-on={on != null && on.group === s.group}
        aria-label={s.project.tracked ? `${name}: ${s.project.commits_30d} commits in 30 days, ${ACTIVITY_LABELS[s.level].toLowerCase()}, ${HEALTH_LABEL[s.project.health ?? 'unknown'].toLowerCase()}` : `${name}: the hub that runs the fleet`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          navigate(href);
        }}
        onPointerEnter={() => setOn(s)}
        onPointerLeave={() => setOn(null)}
        onFocus={() => setOn(s)}
        onBlur={() => setOn(null)}
      >
        <g className={classes.drift} style={style}>
          {/* A hit area of at least 24px, whatever the star's size. */}
          <circle cx={s.x} cy={s.y} r={Math.max(12, s.r + 4)} fill="transparent" />
          {s.project.last_commit_days === 0 ? <circle className={classes.pulse} cx={s.x} cy={s.y} r={s.r} style={style} /> : null}
          <circle className={`${classes.body} ${isHub ? classes.hub : ''}`} data-level={s.level} cx={s.x} cy={s.y} r={s.r} />
          <circle className={classes.ring} cx={s.x} cy={s.y} r={s.r + 4} />
          {isHub ? <text className={classes.hubName} x={s.x} y={s.y + s.r + 17} textAnchor="middle">{name}</text> : null}
        </g>
      </a>
    );
  };

  // Keep the tooltip inside the canvas: flip below a star near the top, clamp at the sides.
  const tip = on && sky ? { left: Math.min(Math.max(on.x, 140), sky.width - 140), top: on.y < 150 ? on.y + on.r + 14 : on.y - on.r - 14, below: on.y < 150 } : null;

  return (
    <div>
      <div className={classes.wrap} ref={ref} style={{ minHeight: sky?.height ?? 440 }}>
        {sky ? (
          <svg className={`${classes.sky} ${on ? classes.dim : ''}`} width={sky.width} height={sky.height} role="group" aria-label={`The fleet: ${projects.length} repositories in ${sky.clusters.length} groups around the ${hubName} hub`}>
            <circle className={classes.halo} cx={sky.cx} cy={sky.cy} r={narrow ? 44 : 84} />
            {sky.clusters.map((c) => (
              <g key={c.key} aria-hidden>
                <line className={classes.spoke} x1={sky.cx} y1={sky.cy} x2={c.x} y2={c.y} />
                {c.stars.map((s) => <line key={s.project.name} className={classes.thread} x1={c.x} y1={c.y} x2={s.x} y2={s.y} />)}
              </g>
            ))}
            {sky.clusters.map((c) => (
              <g key={c.key}>
                <text className={classes.label} data-on={on?.group === c.key} x={c.labelX} y={c.labelY} dy="0.32em" textAnchor={c.anchor} style={narrow ? { fontSize: 10 } : undefined}>
                  {narrow ? (SHORT[c.key] ?? c.heading.split(/ [&(]/)[0]) : c.heading.replace(/\s*\(.*\)$/, '')}
                  {narrow ? null : <tspan className={classes.count}> · {c.stars.length}</tspan>}
                </text>
                {c.stars.map((s) => star(s))}
              </g>
            ))}
            {sky.hub ? star(sky.hub, true) : null}
          </svg>
        ) : null}
        {tip && on ? (
          <div className={classes.tip} role="status" style={{ left: tip.left, top: tip.top, transform: `translate(-50%, ${tip.below ? '0' : '-100%'})` }}>
            <span className={classes.tipName}>{on.project.name}</span>
            <span className={classes.tipText}>{on.project.blurb ?? on.project.description}</span>
            {on.project.tracked ? (
              <span className={classes.tipFacts}>
                <span><strong>{on.project.commits_30d}</strong> commits / 30 days</span>
                <span>{daysAgo(on.project.last_commit_days)}</span>
                <span>{HEALTH_LABEL[on.project.health ?? 'unknown']}</span>
              </span>
            ) : (
              <span className={classes.tipFacts}><span>The hub: it runs every other star here.</span></span>
            )}
          </div>
        ) : null}
      </div>
      <ul className={classes.legend} aria-label="How to read the constellation">
        <li>
          Quiet
          <span className={classes.ramp} aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => <i key={n} style={{ background: `var(--viz-ramp-${n})` }} />)}
          </span>
          On fire <span className="visually-hidden">(shade is activity over 30 days)</span>
        </li>
        <li>Size: commits in 30 days</li>
        <li>Pulse: committed today</li>
      </ul>
    </div>
  );
}
