// One repository: what it is, how it is doing today, and every way into it.
import { Link, useParams } from 'react-router';
import { Button } from '@mantine/core';
import { IconArrowLeft, IconBook2, IconBrandGithub, IconExternalLink, IconGitPullRequest, IconBug } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import roadmap from 'virtual:site/roadmap';
import demos from 'virtual:site/demos';
import { useFleet } from '../data/live';
import { docs } from '../data/content';
import { ACTIVITY_LABELS, STATUS_LABEL, activity, stackName } from '../lib/fleet';
import { date, daysAgo, num, pct } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Chips, Grid, HealthBadge, Page, PageHeader, PostCard, ProjectCard, Section, StatTile } from '../components/ui';
import { ChartFrame, Meter } from '../viz/charts';
import { NotFound } from './Catchall';

export function ProjectPage() {
  const { slug } = useParams();
  const { fleet } = useFleet();
  const project = fleet.projects.find((p) => p.slug === slug);
  usePageTitle(project ? project.name : 'Project not found');
  if (!project) return <NotFound />;

  const group = fleet.groups.find((g) => g.key === project.group);
  const siblings = fleet.projects.filter((p) => p.group === project.group && p.name !== project.name).sort((a, b) => b.commits_30d - a.commits_30d).slice(0, 3);
  const plans = roadmap.filter((r) => r.project === project.name && r.status !== 'declined');
  const written = docs.filter((d) => !d.stub && (d.tags.includes(project.slug) || d.url.includes(`quest-log-${project.slug}`) || d.title.toLowerCase().startsWith(project.name.toLowerCase())));
  const live = demos.live.find((d) => d.project === project.name);
  const hubPage = `${meta.site.hub.site}/projects/${encodeURIComponent(project.name)}`;

  return (
    <Page>
      <p style={{ margin: '0 0 18px' }}>
        <Link to="/projects/" style={{ textDecoration: 'none' }}><IconArrowLeft size={15} style={{ verticalAlign: '-2px' }} aria-hidden /> All projects</Link>
      </p>
      <PageHeader eyebrow={group?.heading ?? 'Project'} title={project.name} lede={project.description}>
        <Button component="a" href={project.repo_url} rel="noopener" leftSection={<IconBrandGithub size={18} aria-hidden />}>Repository</Button>
        {project.live_url ? <Button component="a" href={project.live_url} rel="noopener" variant="default" rightSection={<IconExternalLink size={16} aria-hidden />}>Open it live</Button> : null}
        {project.docs_url && project.docs_url !== project.live_url ? <Button component="a" href={project.docs_url} rel="noopener" variant="default" leftSection={<IconBook2 size={18} aria-hidden />}>Documentation</Button> : null}
      </PageHeader>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', alignItems: 'center', marginBottom: 28, color: 'var(--ink-2)' }}>
        {project.tracked ? <HealthBadge level={project.health} /> : null}
        <span>{STATUS_LABEL[project.status]}</span>
        {project.license ? <span>{project.license} licence</span> : null}
        {project.fork ? <span>Fork</span> : null}
        {project.owner !== meta.site.repository.split('/')[0] ? <span>Owner: {project.owner}</span> : null}
      </div>

      {project.tracked ? (
        <Grid min={170} fit>
          <StatTile label="Commits, last 30 days" value={num(project.commits_30d)} hint={ACTIVITY_LABELS[activity(project)]} />
          <StatTile label="Latest commit" value={<span style={{ fontSize: '1.3rem' }}>{daysAgo(project.last_commit_days)}</span>} hint={project.pushed_at ? `pushed ${date(project.pushed_at)}` : undefined} />
          <StatTile label="Open issues" value={num(project.issues_open)} hint={<a href={`${project.repo_url}/issues`} rel="noopener"><IconBug size={13} style={{ verticalAlign: '-2px' }} aria-hidden /> on GitHub</a>} />
          <StatTile label="Open pull requests" value={num(project.prs_open)} hint={<a href={`${project.repo_url}/pulls`} rel="noopener"><IconGitPullRequest size={13} style={{ verticalAlign: '-2px' }} aria-hidden /> on GitHub</a>} />
          <StatTile label="Stars" value={num(project.stars)} />
        </Grid>
      ) : (
        <Grid min={170} fit>
          <StatTile label="Repositories it runs" value={num(fleet.projects.length - 1)} hint="mounted, monitored and standardized" />
          <StatTile label={`Workflow runs, ${fleet.actions.window_days} days`} value={num(fleet.actions.totals.runs)} hint="across the fleet" />
          {project.pushed_at ? <StatTile label="Latest push" value={<span style={{ fontSize: '1.3rem' }}>{date(project.pushed_at)}</span>} /> : null}
          <StatTile label="Stars" value={num(project.stars)} />
        </Grid>
      )}

      {project.tracked ? <Section id="health" title="How it is doing" lede={<>Read from the hub’s daily review of every repository. The full picture, with each failing check and open item, is on <a href={hubPage}>its page in the Harness Console</a>.</>}>
        <Grid min={320} fit>
          <ChartFrame title="CI pass rate" subtitle={project.ci_pass == null ? 'No recent workflow runs' : `Latest run: ${project.ci_last ?? 'unknown'}`}>
            {project.ci_pass == null ? <p style={{ margin: 0, color: 'var(--ink-2)' }}>This repository has not run CI recently.</p> : (
              <>
                <p style={{ margin: '0 0 10px', fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>{pct(project.ci_pass)}</p>
                <Meter value={project.ci_pass} label={`CI pass rate ${pct(project.ci_pass)}`} />
              </>
            )}
          </ChartFrame>
          {project.deep_dive ? (
            <ChartFrame title="Deep-dive review" subtitle={project.deep_dive.reviewed ? `Reviewed ${date(project.deep_dive.reviewed)} by the daily review agent` : 'Daily review agent'}>
              {project.deep_dive.score != null ? (
                <>
                  <p style={{ margin: '0 0 10px', fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>{Math.round(project.deep_dive.score)}<span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--ink-2)' }}> / 100</span></p>
                  <Meter value={project.deep_dive.score} label={`Review score ${project.deep_dive.score} out of 100`} />
                </>
              ) : null}
              {project.deep_dive.next ? <p style={{ margin: '12px 0 0', color: 'var(--ink-2)', fontSize: '0.9rem' }}><strong style={{ color: 'var(--ink)' }}>Next:</strong> {project.deep_dive.next}</p> : null}
            </ChartFrame>
          ) : null}
        </Grid>
      </Section> : null}

      <Section id="stack" title="Built with">
        <Chips items={[...project.stack.map((s) => ({ label: stackName(s), to: `/skills/#${s.toLowerCase()}` })), ...(project.frontend ? [{ label: `Frontend: ${project.frontend.framework}` }] : []), ...project.topics.filter((t) => !project.stack.includes(t)).map((t) => ({ label: t }))]} />
      </Section>

      {live?.frame ? (
        <Section id="demo" title="Try it here" lede={live.description}>
          <iframe title={`${project.name}, live`} src={live.url} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms" style={{ width: '100%', height: 'min(70vh, 640px)', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' }} />
        </Section>
      ) : null}

      {plans.length ? (
        <Section id="roadmap" title="On the roadmap" action={{ to: '/roadmap/', label: 'Whole roadmap' }}>
          <ul style={{ margin: 0, paddingLeft: '1.2em', display: 'grid', gap: 8 }}>
            {plans.map((r) => <li key={r.id}><strong>{r.title}</strong> <span style={{ color: 'var(--ink-2)' }}>· {r.status}{r.priority ? ` · ${r.priority}` : ''}</span></li>)}
          </ul>
        </Section>
      ) : null}

      {written.length ? (
        <Section id="writing" title="Written up">
          <Grid min={300}>{written.slice(0, 3).map((d) => <PostCard key={d.url} doc={d} />)}</Grid>
        </Section>
      ) : null}

      {siblings.length ? (
        <Section id="related" title={`More in ${group?.heading ?? 'this group'}`}>
          <Grid min={300}>{siblings.map((p) => <ProjectCard key={p.name} project={p} />)}</Grid>
        </Section>
      ) : null}
    </Page>
  );
}
