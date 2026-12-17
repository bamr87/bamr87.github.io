// The shapes the build hands the app (scripts/site/lib/build.mjs → virtual:site/*).

export type Health = 'green' | 'amber' | 'red' | null;
export type ProjectStatus = 'active' | 'maintenance' | 'experiment' | 'archived';

export interface Project {
  name: string;
  slug: string;
  owner: string;
  description: string;
  blurb: string | null;
  group: string;
  status: ProjectStatus;
  fork: boolean;
  featured: boolean;
  stack: string[];
  topics: string[];
  language: string | null;
  license: string | null;
  repo_url: string;
  live_url: string | null;
  docs_url: string | null;
  frontend: { type: string; framework: string } | null;
  /** False when the hub's daily review does not grade this repo (the hub itself): health and commit counts are unknown. */
  tracked: boolean;
  stars: number;
  health: Health;
  ci_last: string | null;
  ci_pass: number | null;
  last_commit_days: number | null;
  commits_30d: number;
  issues_open: number;
  prs_open: number;
  pushed_at: string | null;
  deep_dive: { score: number | null; reviewed: string | null; next: string } | null;
}

export interface Group {
  key: string;
  heading: string;
  blurb: string;
}

export interface DayRuns {
  date: string;
  runs: number;
  hours?: number;
  success_rate_pct?: number;
  turns?: number;
}

export interface Fleet {
  schema: string;
  generated_at: string;
  source: { site: string; repo: string; commit: string; run_url: string };
  kpis: Record<string, number>;
  groups: Group[];
  projects: Project[];
  actions: {
    window_days: number;
    totals: { runs: number; workflows: number; hours: number; success_rate_pct: number; repos_with_activity: number };
    by_day: DayRuns[];
  };
  agents: {
    window_days: number;
    totals: { runs: number; turns: number; commits: number; prs: number; repos_active: number };
    by_day: DayRuns[];
  };
  deep_dive: { cycle: number; processed: number; total: number; avg_score: number } | null;
  features: { features: number; implemented: number; verified: number; scenarios: number; screenshots: number } | null;
  github: { public_repos: number; followers: number } | null;
}

export interface RoadmapItem {
  id: string;
  title: string;
  project: string;
  status: 'proposed' | 'approved' | 'backlog' | 'in-progress' | 'shipped' | 'declined';
  priority: string | null;
  effort: string | null;
  category: string | null;
  summary: string;
  created: string | null;
  url: string | null;
}

export interface Feature {
  id: string;
  title: string;
  description: string;
  status: 'shipped' | 'partial' | 'planned' | 'deprecated' | 'tbd';
  surface: string | null;
  verified: string | null;
}

export interface DocSummary {
  url: string;
  source: string;
  collection: string;
  section: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  date: string | null;
  lastmod: string | null;
  author: string | null;
  categories: string[];
  tags: string[];
  image: string | null;
  featured: boolean;
  noindex: boolean;
  words: number;
  minutes: number;
  stub: boolean;
  /** Where the body is published, under /data/content/. */
  body: string;
  series?: { key: string; index: number; total: number; prev: DocLink | null; next: DocLink | null };
}

export interface DocLink {
  url: string;
  title: string;
}

export interface DocBody {
  url: string;
  html: string;
  toc: { id: string; text: string; depth: number }[];
  newer: DocLink | null;
  older: DocLink | null;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  achievements: string[];
  location: string;
}

export interface Resume {
  source: string;
  personalInfo: { fullName: string; email: string; location: string; website: string; linkedin: string; github: string; summary: string };
  experience: Experience[];
  education: { id: string; institution: string; degree: string; field: string; startDate: string; endDate: string; gpa?: string; honors?: string; location: string }[];
  projects: { id: string; name: string; description: string; technologies: string[]; url?: string; startDate?: string }[];
  skills: { category: string; skills: string[] }[];
}

export interface SiteMeta {
  site: {
    title: string;
    tagline: string;
    description: string;
    url: string;
    locale: string;
    repository: string;
    branch: string;
    hub: { repo: string; site: string };
    social_image: string;
    logo: string;
    analytics?: { ga4?: string };
    feedback: { labels: string[]; template: string };
    links: { label: string; icon: string; url: string }[];
  };
  routes: { path: string; title: string; description: string }[];
  redirects: { from: string; to: string }[];
}

export interface Demos {
  tours: { id: string; title: string; description: string; video: string | null; poster: string | null; duration?: string; chapters?: string[]; source?: string; status?: string }[];
  diagrams: { id: string; title: string; description: string; url: string; kind: string }[];
  live: { project: string; title: string; description: string; url: string; frame: boolean }[];
}
