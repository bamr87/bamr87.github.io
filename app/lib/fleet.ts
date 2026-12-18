// What the pages derive from the fleet rows. Pure functions: the pages pass in
// the (possibly live-refreshed) fleet and draw what comes back.
import type { Fleet, Group, Health, Project } from '../data/types';

/**
 * Repos that are Amr's own work. The hub also tracks vendored upstreams
 * (`related`) and personal forks (`forks`); their commits are mostly someone
 * else's, so they are shown but never counted in a total.
 */
export const isOwned = (p: Project): boolean => p.group !== 'related' && p.group !== 'forks';

/** Activity as five ordered levels, from the last thirty days of commits. The ramp colours follow these. */
export type Activity = 0 | 1 | 2 | 3 | 4;
export const ACTIVITY_LABELS = ['Quiet', 'Ticking over', 'Active', 'Busy', 'On fire'] as const;
export function activity(p: Pick<Project, 'commits_30d'>): Activity {
  const c = p.commits_30d ?? 0;
  if (c >= 80) return 4;
  if (c >= 30) return 3;
  if (c >= 8) return 2;
  if (c >= 1) return 1;
  return 0;
}

export interface FleetTotals {
  projects: number;
  active: number;
  live: number;
  stars: number;
  commits30d: number;
  openIssues: number;
  openPrs: number;
  groups: number;
  health: Record<'green' | 'amber' | 'red' | 'unknown', number>;
  ciPassing: number;
  ciReporting: number;
}

export function totals(fleet: Fleet): FleetTotals {
  const owned = fleet.projects.filter(isOwned);
  const health = { green: 0, amber: 0, red: 0, unknown: 0 };
  let ciPassing = 0;
  let ciReporting = 0;
  for (const p of owned) {
    health[p.health ?? 'unknown'] += 1;
    if (p.ci_last) {
      ciReporting += 1;
      if (p.ci_last === 'success') ciPassing += 1;
    }
  }
  return {
    projects: owned.length,
    active: owned.filter((p) => p.status === 'active').length,
    live: owned.filter((p) => p.live_url).length,
    stars: owned.reduce((n, p) => n + (p.stars ?? 0), 0),
    commits30d: owned.reduce((n, p) => n + (p.commits_30d ?? 0), 0),
    openIssues: owned.reduce((n, p) => n + (p.issues_open ?? 0), 0),
    openPrs: owned.reduce((n, p) => n + (p.prs_open ?? 0), 0),
    groups: new Set(owned.map((p) => p.group)).size,
    health,
    ciPassing,
    ciReporting,
  };
}

export interface GroupView extends Group {
  projects: Project[];
  commits30d: number;
}

/** Groups in the hub's order, each with its projects (most active first); empty groups are left out. */
export function byGroup(fleet: Fleet): GroupView[] {
  return fleet.groups
    .map((g) => {
      const projects = fleet.projects.filter((p) => p.group === g.key).sort((a, b) => b.commits_30d - a.commits_30d || a.name.localeCompare(b.name));
      return { ...g, projects, commits30d: projects.reduce((n, p) => n + p.commits_30d, 0) };
    })
    .filter((g) => g.projects.length > 0);
}

/** Stack tags as the registry writes them → how a reader would say them. */
const STACK_NAMES: Record<string, string> = {
  ai: 'AI / LLM',
  aws: 'AWS',
  bash: 'Bash',
  css: 'CSS',
  django: 'Django',
  docker: 'Docker',
  fastapi: 'FastAPI',
  'github-actions': 'GitHub Actions',
  go: 'Go',
  godot: 'Godot',
  html: 'HTML',
  javascript: 'JavaScript',
  jekyll: 'Jekyll',
  kotlin: 'Kotlin',
  kubernetes: 'Kubernetes',
  langgraph: 'LangGraph',
  markdown: 'Markdown',
  mcp: 'MCP',
  mkdocs: 'MkDocs',
  nextjs: 'Next.js',
  ollama: 'Ollama',
  postgres: 'PostgreSQL',
  python: 'Python',
  rails: 'Rails',
  react: 'React',
  ruby: 'Ruby',
  rust: 'Rust',
  terraform: 'Terraform',
  typescript: 'TypeScript',
  vscode: 'VS Code',
};
export const stackName = (tag: string): string => STACK_NAMES[tag.toLowerCase()] ?? tag.replace(/(^|[-_ ])(\w)/g, (_, sep: string, c: string) => (sep ? ' ' : '') + c.toUpperCase());

export interface SkillEvidence {
  tag: string;
  name: string;
  projects: Project[];
  commits30d: number;
}

/** Every stack tag with the owned repositories that use it: the evidence behind a skill. */
export function stackEvidence(fleet: Fleet): SkillEvidence[] {
  const map = new Map<string, Project[]>();
  for (const p of fleet.projects.filter(isOwned)) {
    for (const raw of p.stack ?? []) {
      const tag = raw.toLowerCase();
      map.set(tag, [...(map.get(tag) ?? []), p]);
    }
  }
  return [...map]
    .map(([tag, projects]) => ({ tag, name: stackName(tag), projects, commits30d: projects.reduce((n, p) => n + p.commits_30d, 0) }))
    .sort((a, b) => b.projects.length - a.projects.length || b.commits30d - a.commits30d || a.name.localeCompare(b.name));
}

export const HEALTH_LABEL: Record<NonNullable<Health> | 'unknown', string> = {
  green: 'Healthy',
  amber: 'Needs a look',
  red: 'Needs attention',
  unknown: 'Not graded',
};

export const STATUS_LABEL: Record<Project['status'], string> = {
  active: 'Active',
  maintenance: 'Maintenance',
  experiment: 'Experiment',
  archived: 'Parked',
};

export type SortKey = 'activity' | 'name' | 'stars' | 'recent';
export function sortProjects(list: Project[], key: SortKey): Project[] {
  const out = [...list];
  const name = (a: Project, b: Project) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
  if (key === 'name') return out.sort(name);
  if (key === 'stars') return out.sort((a, b) => b.stars - a.stars || name(a, b));
  if (key === 'recent') return out.sort((a, b) => (a.last_commit_days ?? 9e9) - (b.last_commit_days ?? 9e9) || name(a, b));
  return out.sort((a, b) => b.commits_30d - a.commits_30d || name(a, b));
}

export function matches(p: Project, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [p.name, p.description, p.blurb ?? '', p.stack.join(' '), p.topics.join(' '), p.language ?? ''].join(' ').toLowerCase().includes(q);
}
