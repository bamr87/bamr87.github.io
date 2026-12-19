// The four things Amr does, each tied to where the proof is: the résumé's
// skill groups (bamr87/cv-pro) and the repositories that use the technology.
// Claims come from data; this file only says which data backs which claim.
import type { Fleet, Project, Resume } from '../data/types';
import { isOwned } from './fleet';

export interface Capability {
  key: string;
  title: string;
  summary: string;
  /** Résumé skill categories that belong to it. */
  resume: string[];
  /** Fleet stack tags and portfolio groups that are evidence for it. */
  stack: string[];
  groups: string[];
}

export const CAPABILITIES: Capability[] = [
  {
    key: 'enterprise',
    title: 'Enterprise systems',
    summary: 'ERP and EPM implementation, integration and architecture for manufacturers: finance, costing, consolidation and the interfaces between them.',
    resume: ['Enterprise Applications', 'Web & Integration'],
    stack: ['django'],
    groups: ['business'],
  },
  {
    key: 'fullstack',
    title: 'Full-stack & cloud',
    summary: 'Custom web applications from schema to deploy, on AWS, GCP and Azure, with CI/CD and automated tests from the first commit.',
    resume: ['Programming Languages', 'Cloud Services', 'DevOps'],
    stack: ['python', 'typescript', 'react', 'rails', 'ruby', 'go', 'rust', 'docker', 'jekyll'],
    groups: ['sites', 'zer0', 'devtools', 'games'],
  },
  {
    key: 'ai',
    title: 'AI agents & automation',
    summary: 'Agent platforms that triage issues, write and review code and keep forty repositories to one standard, with budgets and trip wires.',
    resume: ['AI Engineering'],
    stack: ['ai', 'agents', 'claude', 'claude-code', 'langgraph', 'ollama', 'mcp', 'github-actions'],
    groups: ['agents', 'ai', 'platform'],
  },
  {
    key: 'data',
    title: 'Data & analytics',
    summary: 'Financial data models, warehouses and BI reporting that reconcile operations to the ledger.',
    resume: ['Databases', 'Data & Analytics'],
    stack: ['postgres', 'neo4j', 'qdrant', 'prometheus'],
    groups: ['knowledge'],
  },
];

export interface CapabilityView extends Capability {
  skills: string[];
  projects: Project[];
}

export function capabilities(resume: Resume, fleet: Fleet): CapabilityView[] {
  const owned = fleet.projects.filter(isOwned);
  return CAPABILITIES.map((c) => {
    const skills = resume.skills.filter((s) => c.resume.includes(s.category)).flatMap((s) => s.skills);
    const tags = new Set(c.stack);
    const projects = owned
      .filter((p) => c.groups.includes(p.group) || p.stack.some((s) => tags.has(s.toLowerCase())))
      .sort((a, b) => b.commits_30d - a.commits_30d || a.name.localeCompare(b.name));
    return { ...c, skills: [...new Set(skills)], projects };
  });
}

/** The first full-time role's start: where "years of experience" is counted from. */
export function careerStart(resume: Resume): string {
  const starts = resume.experience.filter((e) => !/intern/i.test(e.position)).map((e) => e.startDate).sort();
  return starts[0] ?? resume.experience.map((e) => e.startDate).sort()[0];
}
