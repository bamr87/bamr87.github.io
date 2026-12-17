// Things to watch and things to open: recorded tours, the hub's animated
// diagrams (framed from the same origin, sandboxed) and the fleet's live apps.
import { useState } from 'react';
import { Link } from 'react-router';
import { Button, SegmentedControl } from '@mantine/core';
import { IconExternalLink, IconPlayerPlay } from '@tabler/icons-react';
import demos from 'virtual:site/demos';
import { useFleet } from '../data/live';
import { usePageTitle } from '../lib/usePageTitle';
import { Grid, HealthBadge, Page, PageHeader, Section, uiClasses } from '../components/ui';
import classes from './Demos.module.css';

function Diagrams() {
  const [pick, setPick] = useState(demos.diagrams[0]?.id ?? '');
  const [playing, setPlaying] = useState(false);
  const diagram = demos.diagrams.find((d) => d.id === pick);
  if (!diagram) return null;
  return (
    <div className={classes.stage}>
      <SegmentedControl
        aria-label="Choose a diagram"
        value={pick}
        onChange={(v) => {
          setPick(v);
          setPlaying(false);
        }}
        data={demos.diagrams.map((d) => ({ value: d.id, label: d.title }))}
        fullWidth
        mb="md"
      />
      <div className={classes.frame}>
        {playing ? (
          // Sandboxed without allow-same-origin: the diagram runs its own script and gets no access to this site's storage.
          <iframe key={diagram.id} src={diagram.url} title={diagram.title} sandbox="allow-scripts allow-popups allow-downloads" loading="lazy" />
        ) : (
          <button type="button" className={classes.poster} onClick={() => setPlaying(true)}>
            <span className={classes.play}><IconPlayerPlay size={30} aria-hidden /></span>
            <strong>{diagram.title}</strong>
            <span>{diagram.description}</span>
            <span className={classes.kind}>Interactive {diagram.kind} diagram · loads from the Harness Console</span>
          </button>
        )}
      </div>
      <p className={classes.caption}>
        {diagram.description}{' '}
        <a href={diagram.url} rel="noopener">Open it full screen <IconExternalLink size={13} style={{ verticalAlign: '-1px' }} aria-hidden /></a>
      </p>
    </div>
  );
}

export function Demos() {
  usePageTitle('Demos');
  const { fleet } = useFleet();
  return (
    <Page>
      <PageHeader eyebrow="Demos" title="Watch it run" lede={`Reading about software is slow. Here are ${demos.tours.length ? 'the tours, ' : ''}the moving diagrams of how the fleet works, and the apps themselves, one click from running.`} />

      {demos.tours.length ? (
        <Section id="tours" title="Guided tours" lede="Narrated recordings made from the same scenarios that test each app, so a tour cannot show something the tests do not check.">
          <Grid min={460}>
            {demos.tours.map((t) => (
              <figure key={t.id} className={classes.tour}>
                <video controls preload="metadata" poster={t.poster ?? undefined} src={t.video ?? undefined} aria-label={t.title} />
                <figcaption>
                  <strong>{t.title}</strong>
                  <span>{t.description}</span>
                  {t.source ? <span className={classes.kind}>Recorded from {t.source}</span> : null}
                </figcaption>
              </figure>
            ))}
          </Grid>
        </Section>
      ) : null}

      {demos.diagrams.length ? (
        <Section id="diagrams" title="How the fleet works, animated" lede="Six diagrams compiled from typed, validated specifications in the hub. Press play, then step through each one.">
          <Diagrams />
        </Section>
      ) : null}

      <Section id="live" title="Open one and use it" lede="Every one of these is deployed from its repository’s main branch.">
        <Grid min={300}>
          {demos.live.map((d) => {
            const project = fleet.projects.find((p) => p.name === d.project);
            return (
              <article key={d.url} className={`${uiClasses.card} ${uiClasses.cardLink}`}>
                <h3 className={uiClasses.cardTitle}>{d.title}</h3>
                <p className={uiClasses.cardText}>{d.description}</p>
                <div className={uiClasses.cardMeta}>
                  {project?.tracked ? <HealthBadge level={project.health} /> : null}
                  {project?.tracked ? <span>{project.commits_30d} commits / 30 days</span> : <span>Rebuilt from its repository every day</span>}
                </div>
                <div className={uiClasses.cardLinks}>
                  <Button component="a" href={d.url} rel="noopener" size="xs" rightSection={<IconExternalLink size={14} aria-hidden />}>Open</Button>
                  {project ? <Button component={Link} to={`/projects/${project.slug}/`} size="xs" variant="default">About it</Button> : null}
                </div>
              </article>
            );
          })}
        </Grid>
      </Section>
    </Page>
  );
}
