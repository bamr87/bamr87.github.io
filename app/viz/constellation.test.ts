import { describe, expect, it } from 'vitest';
import { layout } from './constellation';
import type { Group, Project } from '../data/types';

const p = (name: string, group: string, commits = 0) => ({ name, group, commits_30d: commits }) as Project;
const groups = [{ key: 'a', heading: 'A', blurb: '' }, { key: 'b', heading: 'B', blurb: '' }, { key: 'none', heading: 'None', blurb: '' }] as Group[];
const projects = [p('hub', 'a', 300), p('a1', 'a', 50), p('a2', 'a', 2), p('b1', 'b', 0)];

describe('constellation layout', () => {
  it('puts the hub in the middle and leaves empty groups out', () => {
    const sky = layout(projects, groups, 1000, 'hub');
    expect(sky.hub?.project.name).toBe('hub');
    expect([sky.hub?.x, sky.hub?.y]).toEqual([sky.cx, sky.cy]);
    expect(sky.clusters.map((c) => c.key)).toEqual(['a', 'b']);
    expect(sky.clusters[0].stars.map((s) => s.project.name)).toEqual(['a1', 'a2']);
  });

  it('keeps every star inside the canvas at desktop and phone widths', () => {
    for (const width of [1200, 360]) {
      const sky = layout(projects, groups, width, 'hub');
      for (const s of sky.clusters.flatMap((c) => c.stars)) {
        expect(s.x - s.r).toBeGreaterThan(0);
        expect(s.x + s.r).toBeLessThan(sky.width);
        expect(s.y - s.r).toBeGreaterThan(0);
        expect(s.y + s.r).toBeLessThan(sky.height);
      }
    }
  });

  it('is deterministic and sizes stars by activity', () => {
    const a = layout(projects, groups, 900, 'hub');
    const b = layout(projects, groups, 900, 'hub');
    expect(a).toEqual(b);
    const [busy, quiet] = a.clusters[0].stars;
    expect(busy.r).toBeGreaterThan(quiet.r);
    expect(busy.level).toBeGreaterThan(quiet.level);
  });
});
