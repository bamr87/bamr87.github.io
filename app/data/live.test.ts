import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:site/fleet', () => ({ default: { generated_at: '2026-12-01T00:00:00Z', projects: [], kpis: {} } }));
vi.mock('virtual:site/meta', () => ({ default: { site: { hub: { site: 'https://example.test/hub' } } } }));

import { overlay } from './live';
import type { Fleet, Project } from './types';

const row = (over: Partial<Project>) => ({ name: 'a', stars: 2, health: 'green', commits_30d: 5, issues_open: 1, prs_open: 0, ci_last: 'success', ci_pass: 90, last_commit_days: 3, ...over }) as Project;

describe('overlay', () => {
  const fleet = { generated_at: 'old', kpis: { projects: 2 }, projects: [row({ name: 'a' }), row({ name: 'gone', commits_30d: 7 })] } as unknown as Fleet;

  it('takes the hub’s fresher numbers and keeps what the hub no longer lists', () => {
    const next = overlay(fleet, [{ name: 'a', health: 'red', commits_30d: 40, issues_open: 9, stars: 1 }], { projects: 3 }, 'new');
    expect(next.generated_at).toBe('new');
    expect(next.kpis.projects).toBe(3);
    expect(next.projects[0]).toMatchObject({ health: 'red', commits_30d: 40, issues_open: 9, stars: 2, ci_last: 'success' });
    expect(next.projects[1]).toMatchObject({ name: 'gone', commits_30d: 7 });
  });

  it('does not mutate the baked fleet', () => {
    overlay(fleet, [{ name: 'a', commits_30d: 99 }], undefined, 'new');
    expect(fleet.projects[0].commits_30d).toBe(5);
    expect(fleet.generated_at).toBe('old');
  });
});
