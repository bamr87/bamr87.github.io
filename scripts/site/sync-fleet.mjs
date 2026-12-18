#!/usr/bin/env node
// Pulls what this site shows about the fleet from the places that own it, and
// writes trimmed, deterministic copies into the repo so a build never needs
// the network:
//
//   the hub's published snapshot   → _data/fleet.json     (projects, health, CI,
//     https://bamr87.github.io/bamr87/snapshot/…            activity, roadmap)
//   the hub's bashOS palette       → public/theme.css     (byte-identical)
//   cv-pro's CV data               → _data/resume.json    (phone removed)
//
//   node scripts/site/sync-fleet.mjs            # refresh all three
//   node scripts/site/sync-fleet.mjs --check    # exit 1 if a refresh would change a file
//
// The nightly "Regenerate site indexes" workflow runs it and commits the result.
// The browser also re-reads the same snapshot at run time (app/data/live.ts), so
// the page is never older than the hub's last build; these files are the floor
// it starts from and what it falls back to.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HUB = (process.env.FLEET_SNAPSHOT_BASE ?? 'https://bamr87.github.io/bamr87').replace(/\/+$/, '');
const HUB_RAW = (process.env.FLEET_RAW_BASE ?? 'https://raw.githubusercontent.com/bamr87/bamr87/main').replace(/\/+$/, '');
const CV_URL = process.env.CV_DATA_URL ?? 'https://raw.githubusercontent.com/bamr87/cv-pro/main/cv/data/cv.json';

async function get(url, as = 'json') {
  const res = await fetch(url, { headers: { 'user-agent': 'portfolio-site-sync' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return as === 'json' ? res.json() : res.text();
}
const snap = (doc) => get(`${HUB}/snapshot/${doc}.json`);

const owner = (repoUrl) => /github\.com\/([^/]+)\//.exec(repoUrl ?? '')?.[1] ?? '';
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
/** The first sentence or two of a long field, cut on a sentence end where there is one. */
export function summarize(text, max = 260) {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return (stop > max * 0.5 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…').trim();
}

/** Join the registry, the health rows, the portfolio groups and the deep-dive ledger into one row per repo. */
export function buildProjects({ registry, rows, portfolio, deepDive }) {
  const rowBy = new Map(rows.map((r) => [r.name, r]));
  const diveBy = new Map((deepDive?.repos ?? []).map((r) => [r.repo, r]));
  const marks = portfolio.marks ?? {};
  const members = portfolio.members ?? {};
  const seen = new Set();
  const out = [];
  const push = (reg, group, extra = {}) => {
    if (seen.has(reg.name)) return;
    seen.add(reg.name);
    const row = rowBy.get(reg.name) ?? {};
    const dive = diveBy.get(reg.name);
    out.push({
      name: reg.name,
      owner: owner(reg.repo_url),
      description: clean(reg.description ?? row.description),
      group,
      status: reg.status ?? 'active',
      fork: Boolean(extra.fork || (marks[reg.name] ?? []).includes('fork')),
      stack: reg.stack ?? row.stack ?? [],
      license: reg.license ?? null,
      repo_url: reg.repo_url,
      live_url: reg.live_url ?? null,
      docs_url: reg.docs_url ?? null,
      frontend: reg.frontend && reg.frontend.type !== 'none' ? { type: reg.frontend.type, framework: reg.frontend.framework } : null,
      // False for a repo the hub's daily review does not grade (the hub itself): its numbers below are unknown, not zero.
      tracked: rowBy.has(reg.name),
      stars: row.stars ?? 0,
      health: row.health ?? null,
      ci_last: row.ci_last ?? null,
      ci_pass: row.ci_pass ?? null,
      last_commit_days: row.last_commit_days ?? null,
      commits_30d: row.commits_30d ?? 0,
      issues_open: row.issues_open ?? 0,
      prs_open: row.prs_open ?? 0,
      deep_dive: dive && dive.status === 'done'
        ? { score: dive.score ?? null, reviewed: dive.last_processed ?? null, next: summarize(dive.next_focus, 220) }
        : null,
    });
  };
  // The hub's portfolio map places most repos; one it has not placed yet falls back to where the hub's
  // README would list it (an `extra` entry), then to its registry category.
  const extras = new Map((portfolio.extra ?? []).map((x) => [x.name, x]));
  const byCategory = { docs: 'sites', 'full-stack-ai': 'ai', 'dev-tools': 'devtools', dash: 'platform' };
  for (const reg of registry) {
    const x = extras.get(reg.name);
    push(reg, members[reg.name] ?? members[reg.slug] ?? x?.group ?? byCategory[reg.category] ?? 'devtools', { fork: x?.fork });
  }
  // Repos the hub lists on its portfolio without mounting them (its own repo, forks).
  for (const x of portfolio.extra ?? []) push({ ...x, stack: [], license: null }, x.group, { fork: x.fork });
  return out;
}

export function buildFleet(src) {
  const { manifest, fleet, registry, portfolio, deepDive, actions, ai, roadmap, features } = src;
  const projects = buildProjects({ registry, rows: fleet.rows, portfolio, deepDive });
  return {
    schema: 'portfolio-fleet/v1',
    generated_at: manifest.generated_at,
    source: { site: HUB, repo: manifest.repo, commit: manifest.commit, run_url: manifest.run_url },
    kpis: fleet.kpis,
    groups: (portfolio.groups ?? []).map((g) => ({ key: g.key, heading: clean(g.heading.replace(/^[^\p{L}\p{N}]+/u, '')), blurb: g.blurb })),
    projects,
    // Runs and time only. What the agents cost is the hub's to report, with its caveats (bamr87/bamr87 docs/COCKPIT.md).
    actions: {
      window_days: actions.window_days,
      totals: {
        runs: actions.totals.runs,
        workflows: actions.totals.workflows,
        hours: actions.totals.total_hours,
        success_rate_pct: actions.totals.success_rate_pct,
        repos_with_activity: actions.totals.repos_with_activity,
      },
      by_day: actions.by_day.map((d) => ({ date: d.date, runs: d.runs, hours: Math.round(d.total_min / 6) / 10, success_rate_pct: d.success_rate_pct })),
    },
    agents: {
      window_days: ai.window_days,
      totals: { runs: ai.totals.ci_runs, turns: ai.totals.turns, commits: ai.totals.commits, prs: ai.totals.prs, repos_active: ai.totals.repos_active },
      by_day: ai.by_day.map((d) => ({ date: d.day, runs: d.runs, turns: d.turns })),
    },
    deep_dive: deepDive?.summary
      ? { cycle: deepDive.summary.cycle, processed: deepDive.summary.processed, total: deepDive.summary.total, avg_score: deepDive.summary.avg_score }
      : null,
    features: features?.totals
      ? { features: features.totals.features, implemented: features.totals.implemented, verified: features.totals.verified, scenarios: features.totals.scenarios, screenshots: features.totals.screenshots }
      : null,
    roadmap: roadmap.map((r) => ({
      id: r.id,
      title: clean(r.title),
      project: r.project,
      status: r.status,
      priority: r.priority ?? null,
      effort: r.effort ?? null,
      category: r.category ?? null,
      summary: summarize(r.problem, 220),
      created: r.created ?? null,
      url: r.issue_url && r.issue_url !== 'None' ? r.issue_url : null,
    })),
  };
}

/** cv-pro's CVData, minus what a public page should not carry. */
export function buildResume(cv) {
  const { phone: _phone, ...personal } = cv.personalInfo ?? {};
  return {
    schema: 'cv-pro/CVData',
    source: 'https://github.com/bamr87/cv-pro/blob/main/cv/data/cv.json',
    personalInfo: personal,
    experience: cv.experience ?? [],
    education: cv.education ?? [],
    projects: cv.projects ?? [],
    skills: cv.skills ?? [],
    certifications: cv.certifications ?? [],
    languages: cv.languages ?? [],
  };
}

async function main() {
  const check = process.argv.includes('--check');
  const [manifest, fleet, registry, deepDive, actions, ai, roadmap, features, portfolioText, theme, cv] = await Promise.all([
    snap('manifest'),
    snap('fleet/featured'),
    snap('data/projects'),
    snap('data/deep_dive').catch(() => null),
    snap('data/actions_usage'),
    snap('data/ai_usage'),
    snap('data/roadmap'),
    snap('data/features_index').catch(() => null),
    get(`${HUB_RAW}/_data/portfolio.yml`, 'text'),
    get(`${HUB}/theme.css`, 'text'),
    get(CV_URL),
  ]);
  const outputs = {
    '_data/fleet.json': JSON.stringify(buildFleet({ manifest, fleet, registry, portfolio: yamlLoad(portfolioText), deepDive, actions, ai, roadmap, features }), null, 1) + '\n',
    '_data/resume.json': JSON.stringify(buildResume(cv), null, 1) + '\n',
    'public/theme.css': theme,
  };
  let changed = 0;
  for (const [rel, text] of Object.entries(outputs)) {
    const file = path.join(ROOT, rel);
    const before = await readFile(file, 'utf8').catch(() => null);
    if (before === text) continue;
    changed += 1;
    if (check) console.log(`stale: ${rel}`);
    else {
      await writeFile(file, text);
      console.log(`wrote ${rel}`);
    }
  }
  if (!changed) console.log('fleet data is current');
  if (check && changed) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`sync-fleet: ${err.message}`);
    process.exit(2);
  });
}
