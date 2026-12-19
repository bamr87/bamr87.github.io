// Skills, with evidence. The claims are the résumé's (bamr87/cv-pro); the proof
// is the repositories that use each technology, with how active each one is.
import { Link } from 'react-router';
import resume from 'virtual:site/resume';
import { useFleet } from '../data/live';
import { stackEvidence } from '../lib/fleet';
import { capabilities } from '../lib/capabilities';
import { num } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Chips, Grid, Page, PageHeader, Section, uiClasses } from '../components/ui';
import { ChartFrame, RankedBars } from '../viz/charts';

export function Skills() {
  usePageTitle('Skills & capabilities');
  const { fleet } = useFleet();
  const pillars = capabilities(resume, fleet);
  const evidence = stackEvidence(fleet);
  const strengths = resume.skills.find((s) => s.category === 'Core Strengths')?.skills ?? [];

  return (
    <Page>
      <PageHeader eyebrow="Skills" title="What I can do, and where to check" lede="A skill on a résumé is a claim. Here each one sits beside the engagements it came from and the repositories where you can read the code." />

      <Section id="capabilities" title="Four lines of work">
        <Grid min={420} fit>
          {pillars.map((c) => (
            <article key={c.key} className={uiClasses.card} id={c.key}>
              <h3 className={uiClasses.cardTitle}>{c.title}</h3>
              <p style={{ margin: 0, color: 'var(--ink-2)' }}>{c.summary}</p>
              <Chips items={c.skills.map((s) => ({ label: s }))} limit={14} />
              <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
                In the code:{' '}
                {c.projects.slice(0, 6).map((p, i) => (
                  <span key={p.name}>{i ? ', ' : ''}<Link to={`/projects/${p.slug}/`}>{p.name}</Link></span>
                ))}
                {c.projects.length > 6 ? ` and ${c.projects.length - 6} more` : ''}.
              </p>
            </article>
          ))}
        </Grid>
      </Section>

      {strengths.length ? (
        <Section id="strengths" title="Core strengths" lede="What clients hire me for.">
          <Chips items={strengths.map((s) => ({ label: s }))} />
        </Section>
      ) : null}

      <Section id="evidence" title="Technologies, by the code that uses them" lede="Counted from the stack each repository declares in the fleet registry. Click one to see its repositories.">
        <Grid min={420} fit>
          <ChartFrame title="Repositories per technology" subtitle="Top twelve" table={{ columns: ['Technology', 'Repositories'], rows: evidence.map((e) => [e.name, String(e.projects.length)]) }}>
            <RankedBars unit="repositories" rows={evidence.slice(0, 12).map((e) => ({ key: e.tag, name: e.name, value: e.projects.length, note: `· ${num(e.commits30d)} commits / 30d`, to: `#${e.tag}` }))} />
          </ChartFrame>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            {evidence.slice(0, 14).map((e) => (
              <div key={e.tag} id={e.tag} style={{ scrollMarginTop: 84 }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>{e.name} <span style={{ color: 'var(--ink-2)', fontWeight: 400, fontSize: '0.88rem' }}>· {e.projects.length} {e.projects.length === 1 ? 'repository' : 'repositories'}</span></h3>
                <Chips items={e.projects.map((p) => ({ label: p.name, to: `/projects/${p.slug}/` }))} />
              </div>
            ))}
          </div>
        </Grid>
      </Section>

      <Section id="resume" title="Every skill on the résumé" lede={<>Grouped as the CV groups them. The source is <a href={resume.source} rel="noopener">cv-pro</a>, the same data the PDF is rendered from.</>} action={{ to: '/profile/', label: 'Full résumé' }}>
        <Grid min={320}>
          {resume.skills.filter((s) => s.category !== 'Core Strengths').map((s) => (
            <div key={s.category} className={uiClasses.card}>
              <h3 className={uiClasses.cardTitle}>{s.category}</h3>
              <Chips items={s.skills.map((x) => ({ label: x }))} />
            </div>
          ))}
        </Grid>
      </Section>
    </Page>
  );
}
