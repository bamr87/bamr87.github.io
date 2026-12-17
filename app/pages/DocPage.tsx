// One Markdown document: a post, a note, a doc. Title and facts above, the
// body in the middle, a table of contents beside it on a wide screen, and
// underneath the ways on: the series, older and newer posts, edit, copy, feedback.
import { Suspense, useState } from 'react';
import { Link } from 'react-router';
import { Alert, Button, Group } from '@mantine/core';
import { IconArrowLeft, IconArrowRight, IconBrandGithub, IconCheck, IconLink } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import { useDocBody } from '../data/content';
import { date, titleCase } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import { Chips } from '../components/ui';
import { Prose } from '../components/Prose';
import type { DocLink, DocSummary } from '../data/types';
import classes from './DocPage.module.css';

const HOME: Record<string, { to: string; label: string }> = {
  posts: { to: '/posts/', label: 'Writing' },
  notes: { to: '/notes/', label: 'Notes' },
  notebooks: { to: '/notebooks/', label: 'Notebooks' },
  library: { to: '/docs/', label: 'Docs' },
  repo: { to: '/docs/', label: 'Docs' },
  about: { to: '/about/', label: 'About' },
  hobbies: { to: '/hobbies/', label: 'Hobbies' },
};
const SERIES_NAME: Record<string, { label: string; to: string }> = {
  'quest-log': { label: 'The Quest Log', to: '/quest-log/' },
  'badwill-impairment': { label: 'Badwill Impairment', to: '/tags/#badwill-impairment' },
};

function Step({ link, dir, label }: { link: DocLink | null; dir: 'prev' | 'next'; label: string }) {
  if (!link) return <span />;
  return (
    <Link to={link.url} className={classes.step} data-dir={dir}>
      <span className={classes.stepLabel}>{dir === 'prev' ? <IconArrowLeft size={14} aria-hidden /> : null} {label} {dir === 'next' ? <IconArrowRight size={14} aria-hidden /> : null}</span>
      <strong>{link.title}</strong>
    </Link>
  );
}

function Body({ doc }: { doc: DocSummary }) {
  const body = useDocBody(doc);
  return (
    <div className={classes.layout} data-toc={body.toc.length > 0}>
      <div className={classes.body}>
        <Prose html={body.html} />
      </div>
      {body.toc.length ? (
        <nav className={`${classes.toc} no-print`} aria-label="On this page">
          <p>On this page</p>
          <ul>{body.toc.map((t) => <li key={t.id} data-depth={t.depth}><a href={`#${t.id}`}>{t.text}</a></li>)}</ul>
        </nav>
      ) : null}
      {doc.collection === 'posts' && (body.older || body.newer) ? (
        <nav className={`${classes.steps} no-print`} aria-label="More posts">
          <Step link={body.older} dir="prev" label="Older" />
          <Step link={body.newer} dir="next" label="Newer" />
        </nav>
      ) : null}
    </div>
  );
}

export function DocPage({ doc }: { doc: DocSummary }) {
  usePageTitle(doc.title);
  const [copied, setCopied] = useState(false);
  const home = HOME[doc.collection];
  const series = doc.series ? SERIES_NAME[doc.series.key] : null;
  const edit = `https://github.com/${meta.site.repository}/blob/${meta.site.branch}/${doc.source.split('/').map(encodeURIComponent).join('/')}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(meta.site.url + doc.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard refused: the address bar has it */
    }
  };

  return (
    <article className={classes.article}>
      <header className={classes.header}>
        {home ? <Link className={classes.crumb} to={home.to}><IconArrowLeft size={14} aria-hidden /> {home.label}</Link> : null}
        {doc.series && series ? <p className={classes.series}><Link to={series.to}>{series.label}</Link> · part {doc.series.index} of {doc.series.total}</p> : null}
        <h1 className={classes.title}>{doc.title}</h1>
        {doc.subtitle ? <p className={classes.subtitle}>{doc.subtitle}</p> : null}
        <p className={classes.meta}>
          {doc.collection === 'posts' && doc.author ? <span>{doc.author}</span> : null}
          {doc.date && doc.collection === 'posts' ? <time dateTime={doc.date}>{date(doc.date)}</time> : null}
          {doc.lastmod && doc.lastmod.slice(0, 10) !== (doc.date ?? '').slice(0, 10) ? <span>Updated <time dateTime={doc.lastmod}>{date(doc.lastmod)}</time></span> : null}
          {doc.words > 150 ? <span>{doc.minutes} min read</span> : null}
        </p>
      </header>

      {doc.stub ? <Alert color="gray" mb="lg" maw={760} mx="auto" title="A stub">This page is a placeholder that was never finished. It is kept so old links still work, and left out of lists and search.</Alert> : null}

      <Suspense fallback={<div className={classes.loading} aria-busy="true">Loading…</div>}>
        <Body doc={doc} />
      </Suspense>

      <footer className={`${classes.footer} no-print`}>
        {doc.series ? (
          <nav className={classes.steps} aria-label={`${series?.label ?? 'Series'} navigation`}>
            <Step link={doc.series.prev} dir="prev" label="Previous in the series" />
            <Step link={doc.series.next} dir="next" label="Next in the series" />
          </nav>
        ) : null}
        <Chips items={[...new Set([...doc.categories, ...doc.tags])].map((t) => ({ label: titleCase(t), to: `/tags/#${t}` }))} />
        <Group gap="xs" mt="md">
          <Button component="a" href={edit} rel="noopener" variant="default" size="xs" leftSection={<IconBrandGithub size={15} aria-hidden />}>Edit on GitHub</Button>
          <Button variant="default" size="xs" onClick={copy} leftSection={copied ? <IconCheck size={15} aria-hidden /> : <IconLink size={15} aria-hidden />}>{copied ? 'Link copied' : 'Copy link'}</Button>
        </Group>
      </footer>
    </article>
  );
}
