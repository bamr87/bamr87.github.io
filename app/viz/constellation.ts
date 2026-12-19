// Where each repository sits in the fleet constellation. Pure geometry, no
// randomness: the same fleet at the same size always draws the same sky.
import type { Group, Project } from '../data/types';
import { activity, type Activity } from '../lib/fleet';

export interface Star {
  project: Project;
  x: number;
  y: number;
  r: number;
  level: Activity;
  group: string;
}

export interface Cluster {
  key: string;
  heading: string;
  x: number;
  y: number;
  radius: number;
  /** Where the label sits, and how it is anchored. */
  labelX: number;
  labelY: number;
  anchor: 'start' | 'middle' | 'end';
  stars: Star[];
}

export interface Sky {
  width: number;
  height: number;
  cx: number;
  cy: number;
  hub: Star | null;
  clusters: Cluster[];
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function layout(projects: Project[], groups: Group[], width: number, hubName: string): Sky {
  const narrow = width < 640;
  const height = narrow ? Math.round(width * 1.3) : Math.round(Math.min(680, Math.max(460, width * 0.56)));
  const cx = width / 2;
  const cy = height / 2;
  const maxR = narrow ? 10 : 20;
  const spacing = narrow ? 10 : 21;
  const size = (p: Project) => Math.min(maxR, (narrow ? 4 : 7) + Math.sqrt(p.commits_30d ?? 0) * (narrow ? 0.6 : 1.3));

  const hubProject = projects.find((p) => p.name === hubName) ?? null;
  const rest = projects.filter((p) => p !== hubProject);
  const used = groups.filter((g) => rest.some((p) => p.group === g.key));
  // Leave room at the sides for the labels of the left- and right-most clusters.
  const rx = width * (narrow ? 0.31 : 0.27);
  const ry = height * (narrow ? 0.36 : 0.34);

  const clusters = used.map((g, gi) => {
    const angle = -Math.PI / 2 + (gi / used.length) * Math.PI * 2;
    const gx = cx + Math.cos(angle) * rx;
    const gy = cy + Math.sin(angle) * ry;
    const members = rest.filter((p) => p.group === g.key).sort((a, b) => b.commits_30d - a.commits_30d || a.name.localeCompare(b.name));
    const stars = members.map((p, i) => {
      const d = spacing * Math.sqrt(i + (members.length > 1 ? 0.55 : 0));
      const a = i * GOLDEN + gi;
      return { project: p, x: gx + Math.cos(a) * d, y: gy + Math.sin(a) * d, r: size(p), level: activity(p), group: g.key };
    });
    const radius = spacing * Math.sqrt(members.length) + maxR;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const gap = radius + (narrow ? 8 : 12);
    // Labels sit outside their cluster, away from the hub: beside it on a wide canvas, and above or
    // below it when the cluster is near the vertical axis. A phone has no room at the sides, so there
    // every label goes above or below, held inside the canvas.
    const vertical = narrow || Math.abs(cos) < 0.35;
    const side = Math.abs(sin) < 0.2 ? (gi % 2 ? 1 : -1) : Math.sign(sin);
    return {
      key: g.key,
      heading: g.heading,
      x: gx,
      y: gy,
      radius,
      // Two clusters can share the top or the bottom of a wide canvas; their labels grow away from
      // each other (one ends at its cluster, the other starts there) so they cannot collide.
      labelX: narrow ? Math.min(Math.max(gx, 44), width - 44) : vertical ? gx + (gx < cx - 8 ? 14 : gx > cx + 8 ? -14 : 0) : gx + Math.sign(cos) * gap,
      labelY: vertical ? gy + side * (gap + 4) : gy,
      anchor: (narrow ? 'middle' : vertical ? (gx < cx - 8 ? 'end' : gx > cx + 8 ? 'start' : 'middle') : cos > 0 ? 'start' : 'end') as Cluster['anchor'],
      stars,
    };
  });

  const hub = hubProject ? { project: hubProject, x: cx, y: cy, r: narrow ? 16 : 28, level: activity(hubProject), group: hubProject.group } : null;
  return { width, height, cx, cy, hub, clusters };
}
