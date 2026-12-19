// The content index (bundled) and document bodies (fetched when a page opens).
import { use } from 'react';
import index from 'virtual:site/content';
import type { DocBody, DocSummary } from './types';

export const docs: DocSummary[] = index;

const byUrl = new Map(index.map((d) => [d.url, d]));

/** `/a/b` and `/a/b/` are the same address. */
export function normalizePath(pathname: string): string {
  let p = pathname;
  try {
    p = decodeURIComponent(pathname);
  } catch {
    /* a malformed escape: match it as written */
  }
  if (!/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/')) p += '/';
  return p;
}

export const findDoc = (pathname: string): DocSummary | undefined => byUrl.get(normalizePath(pathname));

const listed = (d: DocSummary) => !d.stub;
const newest = (a: DocSummary, b: DocSummary) => ((a.date ?? '') < (b.date ?? '') ? 1 : (a.date ?? '') > (b.date ?? '') ? -1 : a.title.localeCompare(b.title));

/** Published posts, newest first. Stubs are served but never listed. */
export const posts: DocSummary[] = index.filter((d) => d.collection === 'posts' && listed(d)).sort(newest);

export function collection(key: string): DocSummary[] {
  return index.filter((d) => d.collection === key && listed(d)).sort((a, b) => a.title.localeCompare(b.title));
}

const bodies = new Map<string, Promise<DocBody>>();
function load(doc: DocSummary): Promise<DocBody> {
  let hit = bodies.get(doc.url);
  if (!hit) {
    hit = fetch(`/data/content/${doc.body}`).then((res) => {
      if (!res.ok) throw new Error(`could not load this page (${res.status})`);
      return res.json() as Promise<DocBody>;
    });
    hit.catch(() => bodies.delete(doc.url));
    bodies.set(doc.url, hit);
  }
  return hit;
}

/** Suspends until the document's body arrives. */
export function useDocBody(doc: DocSummary): DocBody {
  return use(load(doc));
}

/** Every tag and category in use, with how many listed documents carry it. */
export function taxonomy(): { term: string; count: number; docs: DocSummary[] }[] {
  const map = new Map<string, DocSummary[]>();
  for (const d of index.filter(listed)) {
    for (const t of new Set([...d.categories, ...d.tags])) map.set(t, [...(map.get(t) ?? []), d]);
  }
  return [...map].map(([term, list]) => ({ term, count: list.length, docs: list.sort(newest) })).sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));
}
