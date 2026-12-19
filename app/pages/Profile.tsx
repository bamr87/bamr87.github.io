// The résumé as one printable page. The same data, in the JSON Resume format,
// is at /resume.json (feature PROFILE-012). The source is bamr87/cv-pro.
import { Link } from 'react-router';
import { Button } from '@mantine/core';
import { IconBraces, IconDownload, IconPrinter } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import resume from 'virtual:site/resume';
import { monthYear } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import classes from './Profile.module.css';

export function Profile() {
  usePageTitle('Profile & résumé');
  const p = resume.personalInfo;
  const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  return (
    <div className={classes.page}>
      <div className={`${classes.tools} no-print`}>
        <Button onClick={() => window.print()} leftSection={<IconPrinter size={16} aria-hidden />}>Print or save as PDF</Button>
        <Button component="a" href="/resume.json" variant="default" leftSection={<IconBraces size={16} aria-hidden />}>JSON Resume</Button>
        <Button component="a" href="https://github.com/bamr87/cv-pro/blob/main/cv/cv.pdf" rel="noopener" variant="default" leftSection={<IconDownload size={16} aria-hidden />}>Typeset PDF</Button>
        <Button component={Link} to="/experience/" variant="subtle">Interactive timeline</Button>
      </div>

      <article className={classes.sheet}>
        <header className={classes.head}>
          <h1>{p.fullName}</h1>
          <p className={classes.role}>{meta.site.tagline}</p>
          <ul className={classes.contact}>
            <li>{p.location}</li>
            <li><a href={`mailto:${p.email}`}>{p.email}</a></li>
            <li><a href={p.linkedin} rel="noopener me">{short(p.linkedin)}</a></li>
            <li><a href={p.github} rel="noopener me">{short(p.github)}</a></li>
            <li><a href={p.website} rel="noopener me">{short(p.website)}</a></li>
          </ul>
        </header>

        <section aria-labelledby="cv-summary">
          <h2 id="cv-summary">Summary</h2>
          <p>{p.summary}</p>
        </section>

        <section aria-labelledby="cv-experience">
          <h2 id="cv-experience">Experience</h2>
          {resume.experience.map((e) => (
            <div key={e.id} className={classes.entry}>
              <div className={classes.entryHead}>
                <h3>{e.position}</h3>
                <span>{monthYear(e.startDate)} – {monthYear(e.endDate)}</span>
              </div>
              <p className={classes.where}>{e.company} · {e.location}</p>
              {e.description ? <p className={classes.context}>{e.description}</p> : null}
              <ul>{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="cv-education">
          <h2 id="cv-education">Education</h2>
          {resume.education.map((e) => (
            <div key={e.id} className={classes.entry}>
              <div className={classes.entryHead}>
                <h3>{e.degree === 'Study Abroad' ? `${e.degree}, ${e.field}` : `${e.degree}, ${e.field}`}</h3>
                <span>{monthYear(e.startDate)} – {monthYear(e.endDate)}</span>
              </div>
              <p className={classes.where}>{e.institution} · {e.location}{e.gpa ? ` · GPA ${e.gpa}` : ''}{e.honors ? ` · ${e.honors}` : ''}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="cv-skills">
          <h2 id="cv-skills">Skills</h2>
          <dl className={classes.skills}>
            {resume.skills.map((s) => (
              <div key={s.category}>
                <dt>{s.category}</dt>
                <dd>{s.skills.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="cv-projects">
          <h2 id="cv-projects">Engagements</h2>
          {resume.projects.map((x) => (
            <div key={x.id} className={classes.entry}>
              <h3>{x.name.replace(/^Engagement Portfolio — /, '')}</h3>
              <p className={classes.context}>{x.description}</p>
            </div>
          ))}
        </section>

        <p className={`${classes.source} no-print`}>
          This page is drawn from <a href={resume.source} rel="noopener">the CV data in bamr87/cv-pro</a>, the same file the typeset PDF is built from, so the two cannot disagree. Open-source work is on the <Link to="/projects/">projects page</Link>.
        </p>
      </article>
    </div>
  );
}
