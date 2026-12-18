// The fleet in numbers. Figures first (stat tiles), then one chart per
// question, each with a table of the same rows.
import { useFleet } from '../data/live';
import { ACTIVITY_LABELS, HEALTH_LABEL, STATUS_LABEL, activity, byGroup, isOwned, stackEvidence, totals } from '../lib/fleet';
import { ago, num, pct, shortDate } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Grid, Page, PageHeader, Section, StatTile } from '../components/ui';
import { ChartFrame, Columns, RankedBars, SegmentedBar, TrendLine } from '../viz/charts';
import type { Project } from '../data/types';

const LIVE = { baked: 'the last build', checking: 'the last build (checking for newer)', live: 'the hub, just now', current: 'the hub (current)', offline: 'the last build (hub unreachable)' } as const;

export function Pulse() {
  usePageTitle('Pulse');
  const { fleet, state } = useFleet();
  const t = totals(fleet);
  const owned = fleet.projects.filter(isOwned);
  const active = [...owned].sort((a, b) => b.commits_30d - a.commits_30d).filter((p) => p.commits_30d > 0).slice(0, 12);
  const groups = byGroup(fleet).filter((g) => g.projects.some(isOwned));
  const stacks = stackEvidence(fleet).slice(0, 12);
  const days = fleet.actions.by_day;
  const agentDays = fleet.agents.by_day;
  const statuses = (Object.keys(STATUS_LABEL) as Project['status'][]).map((s) => ({ key: s, name: STATUS_LABEL[s], value: owned.filter((p) => p.status === s).length }));
  const levels = ACTIVITY_LABELS.map((name, level) => ({ key: String(level), name, value: owned.filter((p) => activity(p) === level).length }));

  return (
    <Page>
      <PageHeader eyebrow="Pulse" title="The fleet in numbers" lede={<>What {num(t.projects)} repositories did lately: commits, CI, automation and the agents that work on them. Data from {LIVE[state]}; the hub took its snapshot {ago(fleet.generated_at)}.</>} />

      <Grid min={170} fit>
        <StatTile label="Commits, last 30 days" value={num(t.commits30d)} hint={`across ${num(owned.filter((p) => p.commits_30d > 0).length)} repositories`} />
        <StatTile label={`Workflow runs, ${fleet.actions.window_days} days`} value={num(fleet.actions.totals.runs)} hint={`${num(fleet.actions.totals.workflows)} workflows`} trend={days.map((d) => d.runs)} />
        <StatTile label="Run success rate" value={pct(fleet.actions.totals.success_rate_pct, 1)} hint={`${num(fleet.actions.totals.hours)} runner hours`} />
        <StatTile label={`Agent turns, ${fleet.agents.window_days} days`} value={num(fleet.agents.totals.turns)} hint={`${num(fleet.agents.totals.prs)} PRs · ${num(fleet.agents.totals.commits)} commits`} trend={agentDays.map((d) => d.turns ?? 0)} />
        <StatTile label="Open pull requests" value={num(t.openPrs)} hint={`${num(t.openIssues)} open issues`} />
        <StatTile label="Stars" value={num(t.stars)} hint={fleet.github ? `${num(fleet.github.followers)} followers` : undefined} />
      </Grid>

      <Section id="automation" title="Automation, day by day" lede="GitHub Actions across the fleet. Two measures of different scale get a chart each, never two axes on one.">
        <Grid min={420} fit>
          <ChartFrame title="Workflow runs per day" subtitle={`Last ${days.length} days, every repository`} table={{ columns: ['Day', 'Runs'], rows: days.map((d) => [d.date, num(d.runs)]) }}>
            <Columns unit="runs" points={days.map((d) => ({ key: d.date, label: shortDate(d.date), value: d.runs }))} />
          </ChartFrame>
          <ChartFrame title="Agent turns per day" subtitle="Model turns taken by AI agents in CI" table={{ columns: ['Day', 'Turns'], rows: agentDays.map((d) => [d.date, num(d.turns ?? 0)]) }}>
            <TrendLine unit="turns" points={agentDays.map((d) => ({ key: d.date, label: shortDate(d.date), value: d.turns ?? 0 }))} />
          </ChartFrame>
        </Grid>
      </Section>

      <Section id="activity" title="Where the work is going">
        <Grid min={420} fit>
          <ChartFrame title="Most active repositories" subtitle="Commits in the last 30 days" table={{ columns: ['Repository', 'Commits'], rows: active.map((p) => [p.name, num(p.commits_30d)]) }}>
            <RankedBars unit="commits" rows={active.map((p) => ({ key: p.name, name: p.name, value: p.commits_30d, to: `/projects/${p.slug}/` }))} />
          </ChartFrame>
          <ChartFrame title="Lines of work" subtitle="Repositories in each group" table={{ columns: ['Group', 'Repositories'], rows: groups.map((g) => [g.heading, String(g.projects.length)]) }}>
            <RankedBars unit="repositories" rows={[...groups].sort((a, b) => b.projects.length - a.projects.length).map((g) => ({ key: g.key, name: g.heading, value: g.projects.length, note: `· ${num(g.commits30d)} commits`, to: `/projects/#${g.key}` }))} />
          </ChartFrame>
        </Grid>
      </Section>

      <Section id="shape" title="The shape of the fleet">
        <Grid min={460} fit>
          <ChartFrame title="Health" subtitle="The hub grades every repository daily on CI, staleness and open work">
            <SegmentedBar
              unit="repositories"
              label="Repositories by health"
              parts={(['green', 'amber', 'red', 'unknown'] as const).map((k) => ({ key: k, name: HEALTH_LABEL[k], value: t.health[k], color: { green: 'var(--good)', amber: 'var(--warning)', red: 'var(--critical)', unknown: 'var(--muted)' }[k] }))}
            />
            <p style={{ margin: '14px 0 0', color: 'var(--ink-2)', fontSize: '0.88rem' }}>
              Red is not hidden here. A repository goes red for a failing workflow or stale work, and the <a href={`${fleet.source.site}/inbox`}>hub’s inbox</a> lists each reason.
            </p>
          </ChartFrame>
          <ChartFrame title="Activity levels" subtitle="Repositories by commits in the last 30 days">
            <SegmentedBar unit="repositories" label="Repositories by activity level" parts={levels.map((l, i) => ({ ...l, color: `var(--viz-ramp-${i + 1})`, ink: i >= 2 ? 'var(--surface)' : 'var(--ink)' }))} />
          </ChartFrame>
          <ChartFrame title="Lifecycle" subtitle="What stage each repository is at" table={{ columns: ['Stage', 'Repositories'], rows: statuses.map((s) => [s.name, String(s.value)]) }}>
            <RankedBars unit="repositories" rows={statuses.filter((s) => s.value > 0).map((s) => ({ key: s.key, name: s.name, value: s.value }))} />
          </ChartFrame>
          <ChartFrame title="Technologies" subtitle="Repositories that use each one" table={{ columns: ['Technology', 'Repositories'], rows: stacks.map((s) => [s.name, String(s.projects.length)]) }}>
            <RankedBars unit="repositories" rows={stacks.map((s) => ({ key: s.tag, name: s.name, value: s.projects.length, to: `/skills/#${s.tag}` }))} />
          </ChartFrame>
        </Grid>
      </Section>

      <Section id="quality" title="Review and verification">
        <Grid min={200} fit>
          {fleet.deep_dive ? <StatTile label="Deep-dive reviews, this cycle" value={`${fleet.deep_dive.processed} / ${fleet.deep_dive.total}`} hint={`average score ${fleet.deep_dive.avg_score}`} /> : null}
          {fleet.features ? <StatTile label="Catalogued features (hub)" value={num(fleet.features.features)} hint={`${num(fleet.features.implemented)} shipped · ${num(fleet.features.verified)} verified in a browser`} /> : null}
          {fleet.features ? <StatTile label="User scenarios" value={num(fleet.features.scenarios)} hint={`${num(fleet.features.screenshots)} evidence screenshots`} /> : null}
          <StatTile label="CI green on last run" value={`${t.ciPassing} / ${t.ciReporting}`} hint="repositories reporting CI" />
        </Grid>
        <p style={{ color: 'var(--ink-2)', marginTop: 18, fontSize: '0.92rem' }}>
          Source: the <a href={`${fleet.source.site}/`}>Harness Console</a> snapshot built from <a href={`https://github.com/${fleet.source.repo}/commit/${fleet.source.commit}`} rel="noopener">{fleet.source.repo}@{fleet.source.commit.slice(0, 7)}</a>. What the agents cost is reported there, with its caveats.
        </p>
      </Section>
    </Page>
  );
}
