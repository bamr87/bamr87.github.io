// The reading rooms: the documentation hub for the whole fleet, the collection
// indexes (notes, notebooks, hobbies), tags and search.
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import { collection, docs, taxonomy } from '../data/content';
import { useFleet } from '../data/live';
import { byGroup, isOwned, matches } from '../lib/fleet';
import { date, titleCase } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Empty, External, Grid, Page, PageHeader, Section, uiClasses } from '../components/ui';
import type { DocSummary } from '../data/types';
import classes from './Library.module.css';

function DocList({ items, dates }: { items: DocSummary[]; dates?: boolean }) {
  return (
    <ul className={classes.docs}>
      {items.map((d) => (
        <li key={d.url}>
          <Link to={d.url}>{d.title}</Link>
          {d.description && d.description !== d.title ? <span>{d.description}</span> : null}
          {dates && d.date ? <time dateTime={d.date}>{date(d.date)}</time> : null}
        </li>
      ))}
    </ul>
  );
}

export function DocsHub() {
  usePageTitle('Documentation');
  const { fleet } = useFleet();
  const [q, setQ] = useState('');
  const hub = meta.site.hub.site;
  const groups = byGroup(fleet).map((g) => ({ ...g, projects: g.projects.filter((p) => matches(p, q)) })).filter((g) => g.projects.length);
  const repo = collection('repo');
  const records = repo.filter((d) => /^\/docs\/(adr|amendments)\//.test(d.url));
  const guides = repo.filter((d) => !records.includes(d));
  const library = collection('library');

  return (
    <Page>
      <PageHeader eyebrow="Docs" title="Documentation, in one place" lede="Each project documents itself in its own repository. This page is the index: where every project’s docs live, the hub’s handbook that governs them all, and this site’s own records." />

      <Grid min={280} fit>
        <a className={`${uiClasses.card} ${uiClasses.cardLink}`} href={`${hub}/documentation`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h2 className={uiClasses.cardTitle}>The hub handbook</h2>
          <p className={uiClasses.cardText}>Every document of the control plane: architecture, the harness, loops, standards, ADRs and the API reference.</p>
        </a>
        <a className={`${uiClasses.card} ${uiClasses.cardLink}`} href="https://bamr87.github.io/README/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h2 className={uiClasses.cardTitle}>README, the context engine</h2>
          <p className={uiClasses.cardText}>Crawlers and distillers that build queryable documentation for every project, for people and for agents (MCP).</p>
        </a>
        <a className={`${uiClasses.card} ${uiClasses.cardLink}`} href={`https://github.com/${meta.site.hub.repo}/tree/main/docs/specs`} rel="noopener" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h2 className={uiClasses.cardTitle}>The Universal Project Standard</h2>
          <p className={uiClasses.cardText}>The rules every repository in the fleet is graded against: repository, quality, frontend, backend, docs and work.</p>
        </a>
      </Grid>

      <Section id="projects" title="By project" lede="Its README, its documentation site where it has one, and its page in the Harness Console.">
        <TextInput aria-label="Filter projects" placeholder="Filter by name or technology…" leftSection={<IconSearch size={16} aria-hidden />} value={q} onChange={(e) => setQ(e.currentTarget.value)} maw={360} mb="lg" />
        {groups.length ? groups.map((g) => (
          <div key={g.key} className={classes.group}>
            <h3>{g.heading}</h3>
            <div className={classes.tableWrap}>
              <table className={classes.table}>
                <thead><tr><th scope="col">Project</th><th scope="col">What it is</th><th scope="col">Read</th></tr></thead>
                <tbody>
                  {g.projects.map((p) => (
                    <tr key={p.name}>
                      <th scope="row"><Link to={`/projects/${p.slug}/`}>{p.name}</Link></th>
                      <td>{p.blurb ?? p.description}</td>
                      <td className={classes.links}>
                        <External href={`${p.repo_url}#readme`}>README</External>
                        {p.docs_url ? <External href={p.docs_url}>Docs</External> : p.live_url ? <External href={p.live_url}>Site</External> : null}
                        {isOwned(p) ? <a href={`${hub}/projects/${encodeURIComponent(p.name)}`}>Console</a> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )) : <Empty>No project matches that filter.</Empty>}
      </Section>

      <Section id="site" title="This site’s own records" lede="How this repository is governed and why it is built the way it is. Open by design.">
        <Grid min={320} fit>
          <div>
            <h3 className={classes.listTitle}>Guides and reference</h3>
            <DocList items={guides} />
          </div>
          <div>
            <h3 className={classes.listTitle}>Decisions and amendments</h3>
            <DocList items={records} />
          </div>
        </Grid>
      </Section>

      {library.length ? (
        <Section id="library" title="Library" lede="Older how-to material kept for reference.">
          <DocList items={library} />
        </Section>
      ) : null}
    </Page>
  );
}

const COLLECTIONS: Record<string, { title: string; eyebrow: string; lede: string }> = {
  notes: { title: 'Notes', eyebrow: 'Notes', lede: 'Working notes and cheat sheets: the things I look up twice.' },
  notebooks: { title: 'Notebooks', eyebrow: 'Notebooks', lede: 'Jupyter notebooks, converted to Markdown.' },
  hobbies: { title: 'Hobbies', eyebrow: 'Outside the terminal', lede: 'What I do when the laptop is closed.' },
};

export function CollectionIndex({ collection: key }: { collection: string }) {
  const info = COLLECTIONS[key];
  usePageTitle(info.title);
  const items = collection(key).filter((d) => d.url !== `/${key}/`);
  return (
    <Page prose>
      <PageHeader eyebrow={info.eyebrow} title={info.title} lede={info.lede} />
      {items.length ? <DocList items={items} /> : <Empty>Nothing published here yet.</Empty>}
    </Page>
  );
}

export function Tags() {
  usePageTitle('Tags');
  const terms = useMemo(() => taxonomy(), []);
  return (
    <Page>
      <PageHeader eyebrow="Tags" title="Everything, by topic" lede={`${terms.length} tags and categories across the writing, notes and docs.`} />
      <nav aria-label="All tags" className={classes.cloud}>
        {terms.map((t) => <a key={t.term} href={`#${t.term}`}>{titleCase(t.term)} <span>{t.count}</span></a>)}
      </nav>
      {terms.map((t) => (
        <section key={t.term} id={t.term} className={classes.term} aria-label={titleCase(t.term)}>
          <h2>{titleCase(t.term)} <span>{t.count}</span></h2>
          <DocList items={t.docs} dates />
        </section>
      ))}
    </Page>
  );
}

export function Search() {
  usePageTitle('Search');
  const { fleet } = useFleet();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const needle = q.trim().toLowerCase();
  const projects = needle ? fleet.projects.filter((p) => matches(p, needle)) : [];
  const pages = needle ? docs.filter((d) => !d.stub && `${d.title} ${d.description ?? ''} ${d.tags.join(' ')} ${d.categories.join(' ')}`.toLowerCase().includes(needle)) : [];
  return (
    <Page prose>
      <PageHeader eyebrow="Search" title="Search the site" lede="Projects, posts, notes and docs. Press / anywhere for the quick palette." />
      <TextInput
        size="md"
        aria-label="Search"
        placeholder="A project, a technology, a topic…"
        leftSection={<IconSearch size={18} aria-hidden />}
        value={q}
        onChange={(e) => setParams(e.currentTarget.value ? { q: e.currentTarget.value } : {}, { replace: true })}
        autoFocus
      />
      <p aria-live="polite" style={{ color: 'var(--ink-2)' }}>{needle ? `${projects.length + pages.length} results` : `${fleet.projects.length} projects and ${docs.filter((d) => !d.stub).length} pages to search.`}</p>
      {projects.length ? (
        <Section title="Projects">
          <ul className={classes.docs}>{projects.map((p) => <li key={p.name}><Link to={`/projects/${p.slug}/`}>{p.name}</Link><span>{p.blurb ?? p.description}</span></li>)}</ul>
        </Section>
      ) : null}
      {pages.length ? (
        <Section title="Pages">
          <DocList items={pages} dates />
        </Section>
      ) : null}
      {needle && !projects.length && !pages.length ? <Empty>Nothing matches “{q}”. Try a project name or a technology.</Empty> : null}
    </Page>
  );
}
