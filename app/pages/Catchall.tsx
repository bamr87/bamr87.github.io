// An address no section claims: a Markdown document, a page that moved, or nothing.
import { Suspense } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Button, Group } from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import meta from 'virtual:site/meta';
import { findDoc, normalizePath } from '../data/content';
import { Page, PageHeader } from '../components/ui';
import { usePageTitle } from '../lib/usePageTitle';
import { issueUrl } from '../lib/feedback';
import { DocPage } from './DocPage';

const moved = new Map(meta.redirects.map((r) => [normalizePath(r.from), r.to]));

export function NotFound() {
  const { pathname } = useLocation();
  usePageTitle('Page not found');
  const report = issueUrl({ repository: meta.site.repository, template: meta.site.feedback.template, labels: meta.site.feedback.labels, pageUrl: meta.site.url + pathname, pageTitle: `Missing page ${pathname}`, type: 'fix-page', description: `The address ${pathname} is not on the site.` });
  return (
    <Page prose>
      <PageHeader eyebrow="404" title="That page is not here" lede={<>Nothing on this site answers to <code>{pathname}</code>. It may have moved when the site was rebuilt, or the link may be wrong.</>}>
        <Button onClick={() => spotlight.open()}>Search the site</Button>
        <Button variant="default" component={Link} to="/">Home</Button>
        <Button variant="default" component={Link} to="/projects/">Projects</Button>
        <Button variant="default" component={Link} to="/posts/">Writing</Button>
        <Button variant="default" component={Link} to="/quest-log/">Quest Log</Button>
      </PageHeader>
      <Group>
        <a href={report} rel="noopener">Report this address</a>
      </Group>
    </Page>
  );
}

export function Catchall() {
  const { pathname } = useLocation();
  const doc = findDoc(pathname);
  if (doc) {
    return (
      <Suspense fallback={<div style={{ minHeight: '70vh' }} aria-busy="true" />}>
        <DocPage doc={doc} key={doc.url} />
      </Suspense>
    );
  }
  const to = moved.get(normalizePath(pathname));
  if (to && !/^https?:/.test(to)) return <Navigate to={to} replace />;
  return <NotFound />;
}
