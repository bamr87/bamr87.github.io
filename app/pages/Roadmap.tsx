// Where the fleet is going: the hub's roadmap as a board (now, next, later,
// shipped), then this site's own feature catalog.
import { useMemo, useState } from 'react';
import { Badge, Group, Select, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import roadmap from 'virtual:site/roadmap';
import features from 'virtual:site/features';
import meta from 'virtual:site/meta';
import { num } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Empty, Grid, Page, PageHeader, Section, StatTile } from '../components/ui';
import { ChartFrame, SegmentedBar } from '../viz/charts';
import type { RoadmapItem } from '../data/types';
import classes from './Roadmap.module.css';

// The pipeline in order: an item only moves rightwards. Ordered, so one hue in rising steps.
const STAGES: { key: RoadmapItem['status']; label: string; lane: string }[] = [
  { key: 'proposed', label: 'Proposed', lane: 'later' },
  { key: 'backlog', label: 'Backlog', lane: 'next' },
  { key: 'approved', label: 'Approved', lane: 'next' },
  { key: 'in-progress', label: 'In progress', lane: 'now' },
  { key: 'shipped', label: 'Shipped', lane: 'shipped' },
];
const LANES = [
  { key: 'now', title: 'Now', blurb: 'Being built' },
  { key: 'next', title: 'Next', blurb: 'Approved or queued' },
  { key: 'later', title: 'Later', blurb: 'Proposed, not yet approved' },
  { key: 'shipped', title: 'Shipped', blurb: 'Done' },
];
const PRIORITY = ['P0', 'P1', 'P2', 'P3'];
const FEATURE_LABEL = { shipped: 'Shipped', partial: 'Partly shipped', planned: 'Planned', deprecated: 'Retired', tbd: 'To be decided' } as const;

function Item({ item }: { item: RoadmapItem }) {
  return (
    <details className={classes.item}>
      <summary>
        <span className={classes.itemTitle}>{item.title}</span>
        <span className={classes.itemMeta}>
          {item.id} · {item.project}
          {item.priority ? ` · ${item.priority}` : ''}
          {item.effort ? ` · size ${item.effort}` : ''}
        </span>
      </summary>
      <p>{item.summary}</p>
      {item.url ? <p><a href={item.url} rel="noopener">Follow it on GitHub</a></p> : null}
    </details>
  );
}

export function Roadmap() {
  usePageTitle('Roadmap');
  const [q, setQ] = useState('');
  const [project, setProject] = useState<string | null>('all');
  const [priority, setPriority] = useState<string | null>('all');
  const items = roadmap.filter((r) => r.status !== 'declined');
  const projects = [...new Set(items.map((r) => r.project))].sort();
  const shown = useMemo(
    () => items.filter((r) => (project === 'all' || r.project === project) && (priority === 'all' || r.priority === priority) && (!q.trim() || `${r.title} ${r.summary} ${r.id} ${r.category}`.toLowerCase().includes(q.trim().toLowerCase()))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q, project, priority],
  );
  const count = (key: string) => items.filter((r) => r.status === key).length;
  const rank = (r: RoadmapItem) => (r.priority ? PRIORITY.indexOf(r.priority) : 9);

  return (
    <Page>
      <PageHeader eyebrow="Roadmap" title="Where this is going" lede={<>{num(items.length)} items on the fleet’s roadmap, kept in the hub as specifications with acceptance criteria. Plans are called plans here; only the last column is done.</>} />

      <Grid min={200} fit>
        <StatTile label="In progress" value={count('in-progress')} />
        <StatTile label="Approved or queued" value={count('approved') + count('backlog')} />
        <StatTile label="Proposed" value={count('proposed')} />
        <StatTile label="Shipped" value={count('shipped')} />
      </Grid>

      <Section id="pipeline" title="The pipeline">
        <ChartFrame title="Items by stage" subtitle="From idea to shipped, left to right">
          <SegmentedBar unit="items" label="Roadmap items by stage" parts={STAGES.map((s, i) => ({ key: s.key, name: s.label, value: count(s.key), color: `var(--viz-ramp-${i + 1})`, ink: i >= 2 ? 'var(--surface)' : 'var(--ink)' }))} />
        </ChartFrame>
      </Section>

      <Section id="board" title="The board">
        <Group gap="sm" align="flex-end" mb="lg" role="search" aria-label="Filter the roadmap">
          <TextInput label="Search" placeholder="Title, id, topic…" leftSection={<IconSearch size={16} aria-hidden />} value={q} onChange={(e) => setQ(e.currentTarget.value)} style={{ flex: '1 1 220px', maxWidth: 340 }} />
          <Select label="Project" value={project} onChange={setProject} allowDeselect={false} data={[{ value: 'all', label: 'Every project' }, ...projects.map((p) => ({ value: p, label: p }))]} w={190} />
          <Select label="Priority" value={priority} onChange={setPriority} allowDeselect={false} data={[{ value: 'all', label: 'Any priority' }, ...PRIORITY.map((p) => ({ value: p, label: p }))]} w={150} />
        </Group>
        <p aria-live="polite" style={{ color: 'var(--ink-2)', margin: '0 0 12px' }}>{shown.length === items.length ? `All ${items.length} items` : `${shown.length} of ${items.length} items`}</p>
        {shown.length ? (
          <div className={classes.board}>
            {LANES.map((lane) => {
              const list = shown.filter((r) => STAGES.find((s) => s.key === r.status)?.lane === lane.key).sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
              return (
                <section key={lane.key} className={classes.lane} aria-label={`${lane.title}: ${list.length} items`}>
                  <header>
                    <h3>{lane.title} <Badge variant="light" size="sm">{list.length}</Badge></h3>
                    <p>{lane.blurb}</p>
                  </header>
                  {list.length ? list.map((r) => <Item key={r.id} item={r} />) : <p className={classes.none}>Nothing here with these filters.</p>}
                </section>
              );
            })}
          </div>
        ) : <Empty>No roadmap item matches those filters.</Empty>}
        <p style={{ color: 'var(--ink-2)', fontSize: '0.92rem', marginTop: 18 }}>
          Source of record: <a href={`${meta.site.hub.site}/roadmap`}>the roadmap in the Harness Console</a>, generated from <code>_data/roadmap.yml</code> in {meta.site.hub.repo}.
        </p>
      </Section>

      <Section id="site" title="This site’s own features" lede="Every user-facing capability of this site has a stable id, a status and, where it has been driven in a real browser, a verification date.">
        <div className={classes.features}>
          {features.map((f) => (
            <article key={f.id} className={classes.feature} data-status={f.status}>
              <div className={classes.featureHead}>
                <code>{f.id}</code>
                <span>{FEATURE_LABEL[f.status] ?? f.status}{f.verified ? ` · verified ${f.verified}` : ''}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.description.replace(/`/g, '')}</p>
            </article>
          ))}
        </div>
      </Section>
    </Page>
  );
}
