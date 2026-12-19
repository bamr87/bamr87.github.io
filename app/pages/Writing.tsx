// /posts/: every post as a timeline by year and month, newest first, with a
// posts-per-month strip that jumps to a month, three views, a category filter,
// a title-or-tag search and newest/oldest order (feature PROFILE-009).
// /quest-log/: the series page, its entries and its own feed (PROFILE-005, PROFILE-013).
import { Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Button, Group, SegmentedControl, Select, TextInput } from '@mantine/core';
import { IconRss, IconSearch } from '@tabler/icons-react';
import { findDoc, posts, useDocBody } from '../data/content';
import { date, titleCase } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Chips, Empty, Grid, Page, PageHeader, PostCard, Section } from '../components/ui';
import { Prose } from '../components/Prose';
import type { DocSummary } from '../data/types';
import classes from './Writing.module.css';

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthKey = (d: DocSummary) => (d.date ?? '').slice(0, 7);
const monthName = (key: string) => MONTH.format(new Date(`${key}-01T00:00:00Z`));

/** Every month from the first post to the last, with how many posts each has. */
function cadence(list: DocSummary[]): { key: string; count: number }[] {
  const keys = list.map(monthKey).filter(Boolean).sort();
  if (!keys.length) return [];
  const counts = new Map<string, number>();
  for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1);
  const out: { key: string; count: number }[] = [];
  let [y, m] = keys[0].split('-').map(Number);
  const [ey, em] = keys[keys.length - 1].split('-').map(Number);
  while (y < ey || (y === ey && m <= em)) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    out.push({ key, count: counts.get(key) ?? 0 });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

type View = 'timeline' | 'cards' | 'list';

export function Writing() {
  usePageTitle('Writing');
  const [view, setView] = useState<View>('timeline');
  const [category, setCategory] = useState<string | null>('all');
  const [q, setQ] = useState('');
  const [order, setOrder] = useState<'newest' | 'oldest'>('newest');

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) for (const c of p.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = posts.filter((p) => (category === 'all' || p.categories.includes(category ?? '')) && (!needle || `${p.title} ${p.tags.join(' ')} ${p.categories.join(' ')}`.toLowerCase().includes(needle)));
    return order === 'newest' ? list : [...list].reverse();
  }, [category, q, order]);
  const months = useMemo(() => {
    const map = new Map<string, DocSummary[]>();
    for (const p of shown) map.set(monthKey(p), [...(map.get(monthKey(p)) ?? []), p]);
    return [...map];
  }, [shown]);
  const strip = useMemo(() => cadence(posts), []);
  const peak = Math.max(...strip.map((s) => s.count), 1);
  const featured = posts.filter((p) => p.featured).slice(0, 3);

  return (
    <Page>
      <PageHeader eyebrow="Writing" title="Notes from the build" lede={<>{posts.length} posts since {posts.length ? new Date(posts[posts.length - 1].date ?? '').getUTCFullYear() : ''}: deep dives into the fleet, enterprise-systems notes, experiments with AI, and a few things that are just for fun.</>}>
        <Button component={Link} to="/quest-log/" variant="light">The Quest Log</Button>
        <Button component="a" href="/feed.xml" variant="default" leftSection={<IconRss size={16} aria-hidden />}>Atom feed</Button>
      </PageHeader>

      {featured.length ? (
        <Section id="featured" title="Start here">
          <Grid min={300}>{featured.map((d) => <PostCard key={d.url} doc={d} />)}</Grid>
        </Section>
      ) : null}

      <Section id="posts-timeline" title="Every post">
        <nav className={classes.cadence} aria-label="Posts per month; choose a month to jump to it">
          {strip.map((s) =>
            s.count ? (
              <a key={s.key} className={classes.cadenceBar} href={`#posts-${s.key}`} title={`${monthName(s.key)}: ${s.count} ${s.count === 1 ? 'post' : 'posts'}`} aria-label={`${monthName(s.key)}: ${s.count} ${s.count === 1 ? 'post' : 'posts'}`}>
                <span style={{ height: `${Math.max(14, (s.count / peak) * 100)}%` }} />
              </a>
            ) : (
              <span key={s.key} className={classes.cadenceGap} aria-hidden />
            ),
          )}
        </nav>
        <div className={classes.cadenceAxis} aria-hidden>
          <span>{strip.length ? monthName(strip[0].key) : ''}</span>
          <span>{strip.length ? monthName(strip[strip.length - 1].key) : ''}</span>
        </div>

        <Group gap="sm" align="flex-end" my="lg" role="search" aria-label="Filter posts">
          <TextInput id="ptl-search" label="Search" placeholder="Title or tag…" leftSection={<IconSearch size={16} aria-hidden />} value={q} onChange={(e) => setQ(e.currentTarget.value)} style={{ flex: '1 1 220px', maxWidth: 340 }} />
          <Select id="ptl-category" label="Category" value={category} onChange={setCategory} allowDeselect={false} data={[{ value: 'all', label: 'Every category' }, ...categories.map(([c, n]) => ({ value: c, label: `${titleCase(c)} (${n})` }))]} w={230} />
          <div>
            <span id="view-label" className={classes.controlLabel}>View</span>
            <SegmentedControl aria-labelledby="view-label" value={view} onChange={(v) => setView(v as View)} data={[{ value: 'timeline', label: 'Timeline' }, { value: 'cards', label: 'Cards' }, { value: 'list', label: 'List' }]} />
          </div>
          <div>
            <span id="order-label" className={classes.controlLabel}>Order</span>
            <SegmentedControl aria-labelledby="order-label" value={order} onChange={(v) => setOrder(v as 'newest' | 'oldest')} data={[{ value: 'newest', label: 'Newest' }, { value: 'oldest', label: 'Oldest' }]} />
          </div>
        </Group>
        <p aria-live="polite" className={classes.count}>{shown.length === posts.length ? `All ${posts.length} posts` : `${shown.length} of ${posts.length} posts`}</p>

        {!shown.length ? <Empty>No post matches. Clear the search or choose another category.</Empty> : null}

        {view === 'cards' ? <Grid min={300}>{shown.map((d) => <PostCard key={d.url} doc={d} />)}</Grid> : null}

        {view === 'list' ? (
          <ul className={classes.list}>
            {shown.map((d) => (
              <li key={d.url} className="ptl-item">
                <time dateTime={d.date ?? undefined}>{date(d.date)}</time>
                <Link to={d.url}>{d.title}</Link>
              </li>
            ))}
          </ul>
        ) : null}

        {view === 'timeline' ? (
          <div className={classes.timeline}>
            {months.map(([key, list], i) => (
              <section key={key} id={`posts-${key}`} className={classes.month} aria-label={monthName(key)}>
                <h3 className={classes.monthName}>
                  {i === 0 || months[i - 1][0].slice(0, 4) !== key.slice(0, 4) ? <span className={classes.year}>{key.slice(0, 4)}</span> : null}
                  {monthName(key).split(' ')[0]}
                </h3>
                <ol className={classes.entries}>
                  {list.map((d) => (
                    <li key={d.url} className={`${classes.entry} ptl-item`}>
                      {d.image ? <img src={d.image} alt="" loading="lazy" decoding="async" /> : null}
                      <div>
                        <h4><Link to={d.url}>{d.title}</Link></h4>
                        {d.description ? <p>{d.description}</p> : null}
                        <div className={classes.entryMeta}>
                          <time dateTime={d.date ?? undefined}>{date(d.date)}</time>
                          <span>{d.minutes} min read</span>
                        </div>
                        <Chips items={d.categories.map((c) => ({ label: titleCase(c), to: `/tags/#${c}` }))} limit={3} />
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : null}
      </Section>
    </Page>
  );
}

function QuestIntro() {
  const doc = findDoc('/quest-log/');
  if (!doc) return null;
  return <QuestBody doc={doc} />;
}
function QuestBody({ doc }: { doc: DocSummary }) {
  const body = useDocBody(doc);
  return <Prose html={body.html} />;
}

export function QuestLog() {
  usePageTitle('The Quest Log');
  const quests = posts.filter((p) => p.categories.includes('quest-log'));
  const kickoff = posts.filter((p) => p.categories.includes('badwill-impairment') && !p.categories.includes('quest-log'));
  return (
    <Page>
      <PageHeader eyebrow="Series" title="The Quest Log" lede="Every level and side quest, one deep dive at a time: what each repository is, how it works, and what the daily review found, open issues included.">
        <Button component="a" href="/feed/quest-log.xml" variant="default" leftSection={<IconRss size={16} aria-hidden />}>Follow the series (Atom)</Button>
        <Button component="a" href="https://linkedin.com/in/amrabdel" rel="noopener me" variant="default">Follow on LinkedIn</Button>
      </PageHeader>

      <Section id="entries" title="The entries" lede={quests.length ? `${quests.length} so far, newest first.` : undefined}>
        {quests.length ? <Grid min={320}>{quests.map((d) => <PostCard key={d.url} doc={d} />)}</Grid> : <Empty>No entries yet. The first one appears here the day it is published.</Empty>}
      </Section>

      {kickoff.length ? (
        <Section id="kickoff" title="Where it started" lede="The posts that drew the map.">
          <Grid min={320}>{kickoff.map((d) => <PostCard key={d.url} doc={d} />)}</Grid>
        </Section>
      ) : null}

      <Section id="about" title="How the log is kept">
        <div style={{ maxWidth: 760 }}>
          <Suspense fallback={<p aria-busy="true">Loading…</p>}><QuestIntro /></Suspense>
        </div>
      </Section>
    </Page>
  );
}
