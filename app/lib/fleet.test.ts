import { describe, expect, it } from 'vitest';
import { activity, byGroup, matches, sortProjects, stackEvidence, stackName, totals } from './fleet';
import type { Fleet, Project } from '../data/types';

const project = (over: Partial<Project>): Project => ({
  name: 'x', slug: 'x', owner: 'bamr87', description: '', blurb: null, group: 'devtools', status: 'active', fork: false, featured: false,
  stack: [], topics: [], language: null, license: null, repo_url: 'https://github.com/bamr87/x', live_url: null, docs_url: null, frontend: null, tracked: true,
  stars: 0, health: null, ci_last: null, ci_pass: null, last_commit_days: null, commits_30d: 0, issues_open: 0, prs_open: 0, pushed_at: null, deep_dive: null,
  ...over,
});

const fleet = {
  groups: [
    { key: 'platform', heading: 'Platform', blurb: '' },
    { key: 'games', heading: 'Games', blurb: '' },
    { key: 'related', heading: 'Related', blurb: '' },
    { key: 'empty', heading: 'Empty', blurb: '' },
  ],
  projects: [
    project({ name: 'hub', group: 'platform', stack: ['python', 'bash'], commits_30d: 120, stars: 3, health: 'red', ci_last: 'success', live_url: 'https://e.x', issues_open: 4 }),
    project({ name: 'Arcade', group: 'games', stack: ['typescript', 'react'], commits_30d: 9, stars: 7, health: 'green', ci_last: 'failure', last_commit_days: 2 }),
    project({ name: 'cli', group: 'platform', stack: ['Python'], commits_30d: 0, status: 'experiment', last_commit_days: 40 }),
    project({ name: 'upstream', group: 'related', stack: ['python'], commits_30d: 500, stars: 9000 }),
  ],
} as unknown as Fleet;

describe('fleet', () => {
  it('counts only owned repositories', () => {
    const t = totals(fleet);
    expect(t.projects).toBe(3);
    expect(t.stars).toBe(10);
    expect(t.commits30d).toBe(129);
    expect(t.live).toBe(1);
    expect(t.health).toEqual({ green: 1, amber: 0, red: 1, unknown: 1 });
    expect([t.ciPassing, t.ciReporting]).toEqual([1, 2]);
  });

  it('bins thirty-day commits into five ordered levels', () => {
    expect([0, 1, 8, 30, 80].map((c) => activity({ commits_30d: c }))).toEqual([0, 1, 2, 3, 4]);
  });

  it('groups in the hub order, drops empty groups, sorts by activity', () => {
    const groups = byGroup(fleet);
    expect(groups.map((g) => g.key)).toEqual(['platform', 'games', 'related']);
    expect(groups[0].projects.map((p) => p.name)).toEqual(['hub', 'cli']);
    expect(groups[0].commits30d).toBe(120);
  });

  it('gathers the repositories behind each stack tag, case folded, upstreams excluded', () => {
    const python = stackEvidence(fleet).find((s) => s.tag === 'python');
    expect(python?.projects.map((p) => p.name)).toEqual(['hub', 'cli']);
    expect(python?.name).toBe('Python');
    expect(stackName('github-actions')).toBe('GitHub Actions');
    expect(stackName('some-new_thing')).toBe('Some New Thing');
  });

  it('sorts and searches', () => {
    const owned = fleet.projects.slice(0, 3);
    expect(sortProjects(owned, 'name').map((p) => p.name)).toEqual(['Arcade', 'cli', 'hub']);
    expect(sortProjects(owned, 'stars')[0].name).toBe('Arcade');
    expect(sortProjects(owned, 'recent')[0].name).toBe('Arcade');
    expect(matches(owned[1], 'REACT')).toBe(true);
    expect(matches(owned[1], 'django')).toBe(false);
  });
});
