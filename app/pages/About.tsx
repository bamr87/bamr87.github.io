// What this site is and how it is made: sources, stack, governance. The prose
// at the end is pages/_about/about.md.
import { Suspense } from 'react';
import { Link } from 'react-router';
import meta from 'virtual:site/meta';
import { collection, findDoc, useDocBody } from '../data/content';
import { useFleet } from '../data/live';
import { ago, date } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Grid, Page, PageHeader, Section, uiClasses } from '../components/ui';
import { Prose } from '../components/Prose';
import type { DocSummary } from '../data/types';
import classes from './Library.module.css';

const STACK = [
  ['React + TypeScript', 'The page, as components.'],
  ['Mantine', 'The component library, drawn in the fleet’s bashOS palette.'],
  ['Vite', 'The build: a static site with a page per address.'],
  ['Markdown', 'Posts, notes and docs, compiled at build time.'],
  ['GitHub Pages + Actions', 'Hosting and deploy, from the main branch.'],
  ['Hand-drawn SVG', 'Every chart and the constellation; no chart library.'],
];

function AboutProse({ doc }: { doc: DocSummary }) {
  const body = useDocBody(doc);
  return <Prose html={body.html} />;
}

export function About() {
  usePageTitle('About this site');
  const { fleet, state } = useFleet();
  const doc = findDoc('/about/');
  const more = collection('about').filter((d) => d.url !== '/about/');
  const repo = `https://github.com/${meta.site.repository}`;
  return (
    <Page>
      <PageHeader eyebrow="About" title="An open portfolio, built from data" lede="This site is the showcase for everything I build. Nothing on it is typed in twice: project facts come from the fleet’s registry, the résumé from the CV repository, and the numbers from the hub’s daily snapshot." />

      <Section id="sources" title="Where each thing comes from">
        <div className={classes.tableWrap}>
          <table className={classes.table}>
            <thead><tr><th scope="col">What you see</th><th scope="col">Source of record</th><th scope="col">How fresh</th></tr></thead>
            <tbody>
              <tr>
                <th scope="row">Projects, health, activity, roadmap</th>
                <td>The <a href={`${fleet.source.site}/`}>Harness Console</a> snapshot, built from <a href={`https://github.com/${fleet.source.repo}`} rel="noopener">{fleet.source.repo}</a></td>
                <td>{ago(fleet.generated_at)} ({state === 'live' ? 'refreshed in your browser' : state === 'offline' ? 'baked at build; hub unreachable' : 'baked at build, checked on load'})</td>
              </tr>
              <tr>
                <th scope="row">Résumé, skills, education</th>
                <td><a href="https://github.com/bamr87/cv-pro" rel="noopener">bamr87/cv-pro</a> (<code>cv/data/cv.json</code>)</td>
                <td>Synced nightly</td>
              </tr>
              <tr>
                <th scope="row">Featured picks and blurbs</th>
                <td><a href={`${repo}/blob/${meta.site.branch}/_data/projects.yml`} rel="noopener"><code>_data/projects.yml</code></a> in this repository</td>
                <td>On every merge</td>
              </tr>
              <tr>
                <th scope="row">Writing, notes, docs</th>
                <td>Markdown under <a href={`${repo}/tree/${meta.site.branch}/pages`} rel="noopener"><code>pages/</code></a></td>
                <td>On every merge</td>
              </tr>
              <tr>
                <th scope="row">Colours</th>
                <td>The bashOS palette, generated in the hub and vendored byte-identical</td>
                <td>Synced nightly</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="stack" title="How it is built" lede={<>The same stack as the Harness Console, so the two read as one product. The decision and its trade-offs are in <Link to="/docs/adr/0002-react-portfolio-on-the-console-stack/">ADR 0002</Link>.</>}>
        <Grid min={260} fit>
          {STACK.map(([name, what]) => (
            <div key={name} className={uiClasses.card}>
              <h3 className={uiClasses.cardTitle}>{name}</h3>
              <p className={uiClasses.cardText}>{what}</p>
            </div>
          ))}
        </Grid>
      </Section>

      <Section id="governance" title="How it is governed" lede="Rules first, then requirements, then features, each traceable to the next.">
        <ul className={classes.docs}>
          <li><Link to="/docs/constitution/">The constitution</Link><span>What must always hold, for people and for AI agents alike.</span></li>
          <li><Link to="/docs/adr/">Architecture decisions</Link><span>Why hard-to-reverse choices were made.</span></li>
          <li><Link to="/roadmap/#site">The feature catalog</Link><span>Every capability of this site, its status and when it was last verified in a browser.</span></li>
          <li><a href={`${repo}/issues`} rel="noopener">Backlog</a><span>GitHub Issues is the backlog of record.</span></li>
          {more.map((d) => <li key={d.url}><Link to={d.url}>{d.title}</Link>{d.description ? <span>{d.description}</span> : null}{d.lastmod ? <time dateTime={d.lastmod}>Updated {date(d.lastmod)}</time> : null}</li>)}
        </ul>
      </Section>

      {doc ? (
        <Section id="why" title="Why it exists">
          <div style={{ maxWidth: 760 }}>
            <Suspense fallback={<p aria-busy="true">Loading…</p>}><AboutProse doc={doc} /></Suspense>
          </div>
        </Section>
      ) : null}
    </Page>
  );
}
