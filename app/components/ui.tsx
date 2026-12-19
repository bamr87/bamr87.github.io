// The pieces pages are assembled from. Each consumes the palette roles and the
// fleet tokens; none sets a colour of its own (UPS-FE-32).
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { IconAlertTriangle, IconArrowRight, IconCircleCheck, IconCircleDashed, IconExclamationCircle, IconExternalLink } from '@tabler/icons-react';
import type { DocSummary, Health, Project } from '../data/types';
import { ACTIVITY_LABELS, HEALTH_LABEL, STATUS_LABEL, activity, stackName } from '../lib/fleet';
import { date, daysAgo, num } from '../lib/format';
import { Sparkline } from '../viz/charts';
import classes from './ui.module.css';

export function Page({ children, prose }: { children: ReactNode; prose?: boolean }) {
  return <div className={`${classes.page} ${prose ? classes.pageProse : ''}`}>{children}</div>;
}

export function PageHeader({ eyebrow, title, lede, children }: { eyebrow?: string; title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className={classes.pageHeader}>
      {eyebrow ? <p className={classes.eyebrow}>{eyebrow}</p> : null}
      <h1 className={classes.pageTitle}>{title}</h1>
      {lede ? <p className={classes.lede}>{lede}</p> : null}
      {children ? <div className={classes.headerActions}>{children}</div> : null}
    </header>
  );
}

export function Section({ id, title, lede, action, children }: { id?: string; title: string; lede?: ReactNode; action?: { to: string; label: string }; children: ReactNode }) {
  return (
    <section className={classes.section} id={id} aria-labelledby={id ? `${id}-title` : undefined}>
      <div className={classes.sectionHead}>
        <div>
          <h2 className={classes.sectionTitle} id={id ? `${id}-title` : undefined}>{title}</h2>
          {lede ? <p className={classes.sectionLede}>{lede}</p> : null}
        </div>
        {action ? (
          <Link className={classes.sectionAction} to={action.to}>
            {action.label} <IconArrowRight size={15} style={{ verticalAlign: '-2px' }} aria-hidden />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/**
 * A responsive grid of equal columns, each at least `min` wide. `fit` stretches a short row of
 * items across the full width (figures, a pair of charts); without it, columns keep their size
 * and a short last row stays left-aligned (card lists).
 */
export function Grid({ min = 280, fit, children }: { min?: number; fit?: boolean; children: ReactNode }) {
  return <div className={classes.grid} style={{ '--min': `${min}px`, ...(fit ? { '--fit': 'auto-fit' } : {}) } as CSSProperties}>{children}</div>;
}

export function StatTile({ label, value, hint, trend }: { label: string; value: ReactNode; hint?: ReactNode; trend?: number[] }) {
  return (
    <div className={classes.stat}>
      <span className={classes.statLabel}>{label}</span>
      <div className={classes.statRow}>
        <span className={classes.statValue}>{value}</span>
        {trend ? <Sparkline values={trend} /> : null}
      </div>
      {hint ? <span className={classes.statHint}>{hint}</span> : null}
    </div>
  );
}

const HEALTH_ICON = { green: IconCircleCheck, amber: IconAlertTriangle, red: IconExclamationCircle, unknown: IconCircleDashed } as const;
const HEALTH_COLOR = { green: 'var(--good)', amber: 'var(--warning)', red: 'var(--critical)', unknown: 'var(--muted)' } as const;

export function HealthBadge({ level }: { level: Health }) {
  const key = level ?? 'unknown';
  const Icon = HEALTH_ICON[key];
  return (
    <span className={classes.health}>
      <Icon className={classes.healthMark} size={15} color={HEALTH_COLOR[key]} aria-hidden />
      {HEALTH_LABEL[key]}
    </span>
  );
}

/** Thirty-day activity as four rising bars: how many are lit is the level. */
export function ActivityMark({ project }: { project: Pick<Project, 'commits_30d'> }) {
  const level = activity(project);
  return (
    <span className={classes.activity} role="img" aria-label={`${ACTIVITY_LABELS[level]}: ${project.commits_30d} commits in 30 days`} title={`${ACTIVITY_LABELS[level]}: ${project.commits_30d} commits in 30 days`}>
      {[1, 2, 3, 4].map((n) => <span key={n} data-on={level >= n} style={{ height: `${25 * n}%` }} />)}
    </span>
  );
}

export function Chips({ items, limit }: { items: { label: string; to?: string }[]; limit?: number }) {
  const shown = limit ? items.slice(0, limit) : items;
  const rest = items.length - shown.length;
  if (!items.length) return null;
  return (
    <ul className={classes.chips}>
      {shown.map((c) => (
        <li key={c.label}>{c.to ? <Link className={classes.chip} to={c.to}>{c.label}</Link> : <span className={classes.chip}>{c.label}</span>}</li>
      ))}
      {rest > 0 ? <li><span className={classes.chip}>+{rest}</span></li> : null}
    </ul>
  );
}

export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener">
      {children} <IconExternalLink size={13} style={{ verticalAlign: '-1px' }} aria-hidden />
    </a>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={`${classes.card} ${classes.cardLink}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <h3 className={classes.cardTitle}>
          <Link className={classes.stretched} to={`/projects/${project.slug}/`}>{project.name}</Link>
        </h3>
        {project.tracked ? <ActivityMark project={project} /> : null}
      </div>
      <p className={classes.cardText}>{project.blurb ?? project.description}</p>
      <Chips items={project.stack.map((s) => ({ label: stackName(s) }))} limit={4} />
      <div className={classes.cardMeta}>
        {project.tracked ? <HealthBadge level={project.health} /> : null}
        <span>{STATUS_LABEL[project.status]}</span>
        {project.tracked ? <span>{daysAgo(project.last_commit_days)}</span> : project.pushed_at ? <span>pushed {date(project.pushed_at)}</span> : null}
        {project.stars ? <span>★ {num(project.stars)}</span> : null}
      </div>
      <div className={classes.cardLinks}>
        <External href={project.repo_url}>Code</External>
        {project.live_url ? <External href={project.live_url}>Live</External> : null}
      </div>
    </article>
  );
}

export function PostCard({ doc, image = true }: { doc: DocSummary; image?: boolean }) {
  return (
    <article className={`${classes.card} ${classes.cardLink}`}>
      {image && doc.image ? <img className={classes.cardImage} src={doc.image} alt="" loading="lazy" decoding="async" /> : null}
      <h3 className={classes.cardTitle}>
        <Link className={classes.stretched} to={doc.url}>{doc.title}</Link>
      </h3>
      {doc.subtitle ?? doc.description ? <p className={classes.cardText}>{doc.subtitle ?? doc.description}</p> : null}
      <div className={classes.cardMeta}>
        {doc.date ? <time dateTime={doc.date}>{date(doc.date)}</time> : null}
        <span>{doc.minutes} min read</span>
      </div>
    </article>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className={classes.empty}>{children}</p>;
}

export { classes as uiClasses };
