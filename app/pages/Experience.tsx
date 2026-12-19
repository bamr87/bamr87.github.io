// Career history: the timeline to see the shape, the list to read the detail.
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@mantine/core';
import { IconFileCv } from '@tabler/icons-react';
import resume from 'virtual:site/resume';
import { careerStart } from '../lib/capabilities';
import { duration, monthYear, monthsBetween, yearsLabel } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Chips, Grid, Page, PageHeader, Section, StatTile, uiClasses } from '../components/ui';
import { ChartFrame } from '../viz/charts';
import { CareerTimeline } from '../viz/CareerTimeline';
import classes from './Experience.module.css';

export function Experience() {
  usePageTitle('Experience');
  const [selected, setSelected] = useState<string | null>(null);
  const employers = new Set(resume.experience.map((e) => e.company));
  const current = resume.experience.filter((e) => e.current);
  const select = (id: string) => {
    setSelected(id);
    document.getElementById(`role-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <Page>
      <PageHeader eyebrow="Experience" title="From plant-floor finance to fleet architect" lede={resume.personalInfo.summary}>
        <Button component={Link} to="/profile/" leftSection={<IconFileCv size={18} aria-hidden />}>Printable résumé</Button>
        <Button component="a" href="/resume.json" variant="default">JSON Resume</Button>
      </PageHeader>

      <Grid min={200} fit>
        <StatTile label="Years in enterprise systems" value={yearsLabel(careerStart(resume))} hint={`since ${monthYear(careerStart(resume))}`} />
        <StatTile label="Employers and clients" value={employers.size} hint={`${resume.experience.length} roles`} />
        <StatTile label="Current roles" value={current.length} hint={current.map((e) => e.company.replace(/ LLC$/, '')).join(' · ')} />
        <StatTile label="Degrees" value={resume.education.filter((e) => /Master|Bachelor/.test(e.degree)).length} hint="MS Information Systems · BS Finance" />
      </Grid>

      <Section id="timeline" title="The timeline" lede="Select a bar to jump to that role.">
        <ChartFrame title="Roles over time" subtitle="One row per employer; current roles in the stronger shade" table={{ columns: ['Role', 'Dates'], rows: resume.experience.map((e) => [`${e.position}, ${e.company}`, `${monthYear(e.startDate)} to ${monthYear(e.endDate)}`]) }}>
          <CareerTimeline resume={resume} selected={selected} onSelect={select} />
        </ChartFrame>
      </Section>

      <Section id="roles" title="Roles">
        <ol className={classes.roles}>
          {resume.experience.map((e) => (
            <li key={e.id} id={`role-${e.id}`} className={classes.role} data-on={selected === e.id}>
              <div className={classes.when}>
                <span>{monthYear(e.startDate)} – {monthYear(e.endDate)}</span>
                <span className={classes.length}>{duration(monthsBetween(e.startDate, e.endDate))}</span>
              </div>
              <div>
                <h3 className={classes.position}>{e.position}</h3>
                <p className={classes.company}>{e.company} · {e.location}</p>
                {e.description ? <p className={classes.context}>{e.description}</p> : null}
                <ul className={classes.points}>{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="engagements" title="Engagement portfolio" lede="Projects delivered at each employer, counted and named on the CV.">
        <Grid min={320}>
          {resume.projects.map((p) => (
            <article key={p.id} className={uiClasses.card}>
              <h3 className={uiClasses.cardTitle}>{p.name.replace(/^Engagement Portfolio — /, '')}</h3>
              <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: '0.92rem' }}>{p.description}</p>
              <Chips items={p.technologies.map((t) => ({ label: t }))} limit={9} />
            </article>
          ))}
        </Grid>
      </Section>

      <Section id="education" title="Education">
        <Grid min={300}>
          {resume.education.map((e) => (
            <article key={e.id} className={uiClasses.card}>
              <h3 className={uiClasses.cardTitle}>{e.degree === 'Study Abroad' ? e.degree : `${e.degree}, ${e.field}`}</h3>
              <p style={{ margin: 0 }}>{e.institution}</p>
              <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: '0.9rem' }}>
                {monthYear(e.startDate)} – {monthYear(e.endDate)} · {e.location}
                {e.gpa ? ` · GPA ${e.gpa}` : ''}
              </p>
              {e.honors ? <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: '0.9rem' }}>{e.honors}</p> : e.degree === 'Study Abroad' ? <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: '0.9rem' }}>{e.field}</p> : null}
            </article>
          ))}
        </Grid>
      </Section>
    </Page>
  );
}
