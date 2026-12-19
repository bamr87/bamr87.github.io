// The fleet, refreshed in the browser.
//
// The build bakes in the hub's snapshot as it stood at the last sync
// (_data/fleet.json). The hub rebuilds its own site every day, at the same
// origin as this one (/bamr87/), so on load this module asks that site for its
// manifest and, when it is newer, overlays the changing numbers (health, CI,
// commits, issues, pull requests, stars) on the baked rows. If the hub cannot
// be reached, nothing changes and the page says its data is the baked copy.
import { useSyncExternalStore } from 'react';
import baked from 'virtual:site/fleet';
import meta from 'virtual:site/meta';
import type { Fleet, Project } from './types';

export type LiveState = 'baked' | 'checking' | 'live' | 'current' | 'offline';

interface Store {
  fleet: Fleet;
  state: LiveState;
}

let store: Store = { fleet: baked, state: 'baked' };
const listeners = new Set<() => void>();
const emit = (next: Store) => {
  store = next;
  for (const l of listeners) l();
};

interface HubRow {
  name: string;
  health?: Project['health'];
  ci_last?: string | null;
  ci_pass?: number | null;
  last_commit_days?: number | null;
  commits_30d?: number;
  issues_open?: number;
  prs_open?: number;
  stars?: number;
}

/** Lay the hub's fresher rows over the baked ones. A repo the hub no longer lists keeps its baked row. */
export function overlay(fleet: Fleet, rows: HubRow[], kpis: Record<string, number> | undefined, generatedAt: string): Fleet {
  const by = new Map(rows.map((r) => [r.name, r]));
  return {
    ...fleet,
    generated_at: generatedAt,
    kpis: kpis ?? fleet.kpis,
    projects: fleet.projects.map((p) => {
      const r = by.get(p.name);
      if (!r) return p;
      return {
        ...p,
        health: r.health ?? p.health,
        ci_last: r.ci_last ?? p.ci_last,
        ci_pass: r.ci_pass ?? p.ci_pass,
        last_commit_days: r.last_commit_days ?? p.last_commit_days,
        commits_30d: r.commits_30d ?? p.commits_30d,
        issues_open: r.issues_open ?? p.issues_open,
        prs_open: r.prs_open ?? p.prs_open,
        stars: Math.max(r.stars ?? 0, p.stars),
      };
    }),
  };
}

let started = false;
async function refresh(): Promise<void> {
  if (started || typeof fetch !== 'function') return;
  started = true;
  const base = meta.site.hub.site.replace(/\/+$/, '');
  // The built page's policy allows requests to its own origin only, which is where the hub is in
  // production. A preview on another host keeps the baked copy rather than ask and be refused.
  if (import.meta.env.PROD && new URL(base).origin !== window.location.origin) return;
  emit({ ...store, state: 'checking' });
  try {
    const manifest = (await (await fetch(`${base}/snapshot/manifest.json`, { cache: 'no-cache' })).json()) as { generated_at?: string };
    if (!manifest.generated_at || manifest.generated_at <= baked.generated_at) {
      emit({ ...store, state: 'current' });
      return;
    }
    const view = (await (await fetch(`${base}/snapshot/fleet/featured.json`, { cache: 'no-cache' })).json()) as { rows?: HubRow[]; kpis?: Record<string, number> };
    if (!Array.isArray(view.rows)) throw new Error('unexpected snapshot shape');
    emit({ fleet: overlay(baked, view.rows, view.kpis, manifest.generated_at), state: 'live' });
  } catch {
    emit({ ...store, state: 'offline' });
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  void refresh();
  return () => listeners.delete(listener);
}

/** The fleet as of now, and how fresh it is. */
export function useFleet(): Store {
  return useSyncExternalStore(subscribe, () => store, () => store);
}
