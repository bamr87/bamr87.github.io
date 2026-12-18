// The front door: who Amr is, the fleet as it stands right now, what he does,
// and where to go next. Every number on it is read from data.
import { Link } from 'react-router';
import { Button } from '@mantine/core';
import { IconBrandGithub, IconBuildingFactory2, IconChartHistogram, IconCode, IconFileCv, IconRobot } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import resume from 'virtual:site/resume';
import demos from 'virtual:site/demos';
import { useFleet } from '../data/live';
import { posts } from '../data/content';
import { totals, isOwned } from '../lib/fleet';
import { capabilities, careerStart } from '../lib/capabilities';
import { ago, num, yearsLabel } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Grid, Page, PostCard, ProjectCard, Section } from '../components/ui';
import { Constellation } from '../viz/Constellation';
import classes from './Home.module.css';

const PILLAR_ICON = { enterprise: IconBuildingFactory2, fullstack: IconCode, ai: IconRobot, data: IconChartHistogram } as const;
const github = meta.site.links.find((l) => l.icon === 'github')?.url ?? `https://github.com/${meta.site.repository.split('/')[0]}`;

export function Home() {
  usePageTitle(null);
  const { fleet } = useFleet();
  const t = totals(fleet);
  const years = yearsLabel(careerStart(resume));
  const owned = fleet.projects.filter(isOwned);
  const featured = owned.filter((p) => p.featured);
  const busiest = owned.filter((p) => !p.featured).sort((a, b) => b.commits_30d - a.commits_30d).slice(0, 6 - featured.length);
  const pillars = capabilities(resume, fleet);
  const lead = posts.filter((d) => d.featured).slice(0, 3);
  const writing = lead.length >= 3 ? lead : posts.slice(0, 3);

  return (
    <>
      <section className={classes.hero} aria-labelledby="hero-title">
        <div className={classes.heroInner}>
          <p className={classes.status}><span className={classes.statusDot} aria-hidden />Open to collaboration · {resume.personalInfo.location.replace(/\s+\d{5}.*/, '')}</p>
          <h1 className={classes.headline} id="hero-title">
            I build <em>systems</em> that keep running.
          </h1>
          <p className={classes.lede}>
            I’m {resume.personalInfo.fullName}: a solutions architect with {years} years in ERP, EPM and financial systems, and the maintainer of an open-source fleet of {t.projects} repositories that AI agents help keep healthy. This site shows all of it, live.
          </p>
          <div className={classes.actions}>
            <Button component={Link} to="/projects/" size="md">Explore the work</Button>
            <Button component={Link} to="/profile/" size="md" variant="default" leftSection={<IconFileCv size={18} aria-hidden />}>Résumé</Button>
            <Button component="a" href={github} rel="noopener me" size="md" variant="default" leftSection={<IconBrandGithub size={18} aria-hidden />}>GitHub</Button>
          </div>
          <dl className={classes.figures}>
            {[
              [num(t.projects), 'repositories'],
              [num(t.commits30d), 'commits in 30 days'],
              [num(fleet.actions.totals.runs), `automation runs in ${fleet.actions.window_days} days`],
              [num(t.live), 'live sites and apps'],
              [`${years}`, 'years in enterprise systems'],
            ].map(([value, label]) => (
              <div key={label} className={classes.figure}>
                <dt className="visually-hidden">{label}</dt>
                <dd style={{ margin: 0 }}>
                  <span className={classes.figureValue}>{value}</span>
                  <span className={classes.figureLabel} aria-hidden>{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Page>
        <Section id="fleet" title="The fleet, right now" lede={<>One star per repository, grouped by what it is, around the hub that runs them. Refreshed from the hub’s snapshot of {ago(fleet.generated_at)}.</>} action={{ to: '/pulse/', label: 'All the numbers' }}>
          <div className={classes.skyCard}>
            <Constellation projects={fleet.projects} groups={fleet.groups} hubName={meta.site.hub.repo.split('/')[1]} />
          </div>
        </Section>

        <Section id="work" title="Selected work" lede="Three I would show first, and what has been busiest this month." action={{ to: '/projects/', label: `All ${t.projects} projects` }}>
          <Grid min={300}>{[...featured, ...busiest].map((p) => <ProjectCard key={p.name} project={p} />)}</Grid>
        </Section>

        <Section id="capabilities" title="What I do" lede="Four lines of work. Each one is backed by engagements on the résumé and by code you can read." action={{ to: '/skills/', label: 'Skills, with evidence' }}>
          <Grid min={250} fit>
            {pillars.map((c) => {
              const Icon = PILLAR_ICON[c.key as keyof typeof PILLAR_ICON];
              return (
                <article key={c.key} className={classes.pillar}>
                  <span className={classes.pillarIcon}><Icon size={22} stroke={1.6} aria-hidden /></span>
                  <h3 className={classes.pillarTitle}>{c.title}</h3>
                  <p className={classes.pillarText}>{c.summary}</p>
                  <p className={classes.pillarProof}>
                    <strong>{c.projects.length}</strong> repositories · <strong>{c.skills.length}</strong> named skills
                  </p>
                </article>
              );
            })}
          </Grid>
        </Section>

        {writing.length ? (
          <Section id="writing" title="Writing" lede="Build notes, deep dives and the Quest Log: one entry per repository, score included." action={{ to: '/posts/', label: 'All writing' }}>
            <Grid min={300}>{writing.map((d) => <PostCard key={d.url} doc={d} />)}</Grid>
          </Section>
        ) : null}

        <section className={classes.cta} aria-labelledby="cta-title">
          <h2 className={classes.ctaTitle} id="cta-title">Have a system that needs untangling?</h2>
          <p className={classes.ctaText}>
            ERP upgrades, finance integrations, a codebase that needs agents and guardrails, or a team that wants to own its tools. Read how I have done it before, watch it run, then get in touch.
          </p>
          <div className={classes.actions}>
            <Button component="a" href={`mailto:${resume.personalInfo.email}`} size="md">Email me</Button>
            <Button component="a" href={resume.personalInfo.linkedin} rel="noopener me" size="md" variant="default">LinkedIn</Button>
            <Button component={Link} to="/experience/" size="md" variant="default">See the experience</Button>
            {demos.tours.length || demos.diagrams.length ? <Button component={Link} to="/demos/" size="md" variant="default">Watch the demos</Button> : null}
          </div>
        </section>
      </Page>
    </>
  );
}
