// Every repository, grouped the way the hub's portfolio groups them, with the
// same live numbers as the constellation. Filters sit in one row above
// everything they scope and are kept in the address, so a view can be shared.
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Chip, Group, SegmentedControl, Select, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useFleet } from '../data/live';
import { byGroup, isOwned, matches, sortProjects, totals, STATUS_LABEL, type SortKey } from '../lib/fleet';
import { num } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Empty, Grid, Page, PageHeader, ProjectCard, Section } from '../components/ui';
import type { Project } from '../data/types';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'activity', label: 'Most active' },
  { value: 'recent', label: 'Latest commit' },
  { value: 'stars', label: 'Stars' },
  { value: 'name', label: 'Name' },
];

export function Projects() {
  usePageTitle('Projects');
  const { fleet } = useFleet();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? 'all';
  const sort = (params.get('sort') as SortKey) ?? 'activity';
  const liveOnly = params.get('live') === '1';
  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value == null || value === '' || value === 'all' || (key === 'sort' && value === 'activity')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const t = totals(fleet);
  const keep = (p: Project) => matches(p, q) && (status === 'all' || p.status === status) && (!liveOnly || Boolean(p.live_url));
  const groups = useMemo(
    () => byGroup(fleet).map((g) => ({ ...g, projects: sortProjects(g.projects.filter(keep), sort) })).filter((g) => g.projects.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fleet, q, status, sort, liveOnly],
  );
  const shown = groups.reduce((n, g) => n + g.projects.length, 0);

  return (
    <Page>
      <PageHeader
        eyebrow="Projects"
        title="Everything I build and maintain"
        lede={<>{num(t.projects)} repositories of my own across {t.groups} lines of work, plus the upstreams and forks the fleet depends on. {num(t.live)} have something live you can open.</>}
      />
      <Group gap="sm" align="flex-end" mb="xl" role="search" aria-label="Filter projects">
        <TextInput
          label="Search"
          placeholder="Name, technology, topic…"
          leftSection={<IconSearch size={16} aria-hidden />}
          value={q}
          onChange={(e) => set('q', e.currentTarget.value)}
          style={{ flex: '1 1 240px', maxWidth: 360 }}
        />
        <Select label="Status" data={[{ value: 'all', label: 'Any status' }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))]} value={status} onChange={(v) => set('status', v)} allowDeselect={false} w={170} />
        <div>
          <span id="sort-label" style={{ display: 'block', fontSize: 'var(--mantine-font-size-sm)', fontWeight: 500, marginBottom: 2 }}>Sort</span>
          <SegmentedControl aria-labelledby="sort-label" data={SORTS} value={sort} onChange={(v) => set('sort', v)} />
        </div>
        <Chip checked={liveOnly} onChange={(v) => set('live', v ? '1' : null)} variant="outline" mb={3}>Has a live site</Chip>
      </Group>
      <p aria-live="polite" style={{ color: 'var(--ink-2)', margin: '0 0 8px' }}>
        {shown === fleet.projects.length ? `All ${shown} repositories` : `${shown} of ${fleet.projects.length} repositories`}
      </p>
      {groups.length ? (
        groups.map((g) => (
          <Section key={g.key} id={g.key} title={g.heading} lede={`${g.blurb} ${g.projects.length === 1 ? 'One repository' : `${g.projects.length} repositories`}${g.projects.some(isOwned) ? `, ${num(g.projects.reduce((n, p) => n + p.commits_30d, 0))} commits in 30 days` : ''}.`}>
            <Grid min={300}>{g.projects.map((p) => <ProjectCard key={p.name} project={p} />)}</Grid>
          </Section>
        ))
      ) : (
        <Empty>No repository matches those filters. Clear the search or pick another status.</Empty>
      )}
    </Page>
  );
}
