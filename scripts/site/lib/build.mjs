// Everything the site is made of, gathered once: settings, the fleet, the
// résumé, the compiled content and the list of every address the site answers.
// The Vite plugin (../vite-plugin.mjs) serves these to the app as virtual
// modules; outputs.mjs writes the files a static host needs around the app.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { bodyPath, compile, loadYaml, summary, normalizeUrl } from './content.mjs';
import { slugify } from './markdown.mjs';

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** The pages the app itself draws (not Markdown), with what a link card or a search engine should say about each. */
export const APP_ROUTES = [
  { path: '/', title: 'Amr Abdel-Motaleb — Solutions Architect & Engineer', nav: 'Home', description: null },
  { path: '/projects/', title: 'Projects', nav: 'Projects', description: 'Every repository in the bamr87 fleet, grouped by what it is, with live health, CI and activity.' },
  { path: '/pulse/', title: 'Pulse', nav: 'Pulse', description: 'Live statistics for the fleet: commits, CI, automation runs, agent activity and health, refreshed from the hub every day.' },
  { path: '/skills/', title: 'Skills & capabilities', nav: 'Skills', description: 'What Amr Abdel-Motaleb does, with the repositories that prove each skill.' },
  { path: '/experience/', title: 'Experience', nav: 'Experience', description: 'Career history: fifteen years across ERP, EPM and financial systems, as an interactive timeline.' },
  { path: '/roadmap/', title: 'Roadmap', nav: 'Roadmap', description: 'What is planned, in progress and shipped across the fleet, from the hub’s roadmap and this site’s feature catalog.' },
  { path: '/demos/', title: 'Demos', nav: 'Demos', description: 'Animated architecture diagrams of how the fleet works, and live applications to open and use.' },
  { path: '/posts/', title: 'Writing', nav: 'Writing', description: 'Posts by Amr Abdel-Motaleb on enterprise systems, open source, AI agents and building in public.' },
  { path: '/quest-log/', title: 'The Quest Log', nav: 'Quest Log', description: 'My repositories, written up as levels and side quests, one per deep dive.' },
  { path: '/tags/', title: 'Tags', nav: 'Tags', description: 'Every tag and category used across the writing, notes and docs on this site.' },
  { path: '/search/', title: 'Search', nav: 'Search', description: 'Search every project, post, note and document on this site.' },
  { path: '/docs/', title: 'Documentation', nav: 'Docs', description: 'Documentation for every project in the fleet, in one place: live docs sites, the hub’s handbook and this site’s own records.' },
  { path: '/notes/', title: 'Notes', nav: 'Notes', description: 'Working notes and cheat sheets.' },
  { path: '/notebooks/', title: 'Notebooks', nav: 'Notebooks', description: 'Jupyter notebooks published on this site, converted to Markdown.' },
  { path: '/hobbies/', title: 'Hobbies', nav: 'Hobbies', description: 'Outside the terminal.' },
  { path: '/profile/', title: 'Profile & résumé', nav: 'Résumé', description: 'Amr Abdel-Motaleb’s résumé: experience, education and skills, also published as JSON Resume.' },
  { path: '/about/', title: 'About this site', nav: 'About', description: 'What this site is, where its data comes from, and how it is built and governed.' },
];

const projectSlug = (name) => slugify(name.replace(/\./g, '-')) || 'project';

/** The hub's fleet rows, overlaid with this repo's own curation (_data/projects.yml) and GitHub metadata (_data/portfolio.yml). */
export function mergeFleet(fleet, registry, portfolio, groupOverrides = {}) {
  const curated = new Map((registry?.projects ?? []).map((p) => [p.repo, p]));
  const meta = new Map((portfolio?.projects ?? []).map((p) => [p.repo, p]));
  const excluded = new Set(registry?.exclude ?? []);
  const projects = fleet.projects
    .filter((p) => !excluded.has(p.name))
    .map((p) => {
      const c = curated.get(p.name) ?? {};
      const m = meta.get(p.name) ?? {};
      const live = c.live_url === false || c.live_url === 'none' ? null : typeof c.live_url === 'string' ? c.live_url : p.live_url;
      return {
        ...p,
        group: groupOverrides[p.name] ?? p.group,
        slug: projectSlug(p.name),
        // A longer registry description beats a short hand-written blurb; the blurb is the card's one-liner.
        blurb: c.blurb ?? null,
        featured: c.featured === true,
        live_url: live,
        topics: m.topics ?? [],
        language: m.language ?? null,
        pushed_at: m.pushed_at ?? null,
        stars: Math.max(p.stars ?? 0, m.stars ?? 0),
      };
    });
  const { roadmap, ...rest } = fleet;
  return {
    fleet: { ...rest, projects, github: portfolio?.totals ? { public_repos: portfolio.totals.public_repos, followers: portfolio.totals.followers } : null },
    roadmap: roadmap ?? [],
  };
}

/** cv-pro's CVData → JSON Resume (https://jsonresume.org/schema), the document served at /resume.json. */
export function toJsonResume(resume, site) {
  const p = resume.personalInfo ?? {};
  const [city, region] = String(p.location ?? '').replace(/\s+\d{5}.*$/, '').split(',').map((s) => s.trim());
  const day = (ym) => (ym ? (ym.length === 7 ? `${ym}-01` : ym) : undefined);
  const profiles = [];
  if (p.github) profiles.push({ network: 'GitHub', username: p.github.split('/').pop(), url: p.github });
  if (p.linkedin) profiles.push({ network: 'LinkedIn', username: p.linkedin.split('/').pop(), url: p.linkedin });
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: p.fullName,
      label: site.tagline,
      email: p.email,
      url: site.url,
      summary: p.summary,
      location: { city, region, countryCode: 'US' },
      profiles,
    },
    work: (resume.experience ?? []).map((e) => ({
      name: e.company,
      position: e.position,
      location: e.location,
      startDate: day(e.startDate),
      ...(e.endDate ? { endDate: day(e.endDate) } : {}),
      summary: e.description,
      highlights: e.achievements ?? [],
    })),
    education: (resume.education ?? []).map((e) => ({
      institution: e.institution,
      area: e.field,
      studyType: e.degree,
      startDate: day(e.startDate),
      ...(e.endDate ? { endDate: day(e.endDate) } : {}),
      ...(e.gpa ? { score: String(e.gpa) } : {}),
    })),
    skills: (resume.skills ?? []).map((s) => ({ name: s.category, keywords: s.skills ?? [] })),
    projects: (resume.projects ?? []).map((x) => ({
      name: x.name,
      description: x.description,
      keywords: x.technologies ?? [],
      ...(x.url ? { url: x.url } : {}),
      ...(x.startDate ? { startDate: day(x.startDate) } : {}),
    })),
    meta: { canonical: `${site.url}/resume.json`, version: 'v1.0.0', lastModified: undefined },
  };
}

/** Load and join everything. Pure reads: nothing here touches the network or writes a file. */
export function gather(root) {
  const site = loadYaml(path.join(root, '_data/site.yml'));
  const registry = loadYaml(path.join(root, '_data/projects.yml'));
  const portfolioFile = path.join(root, '_data/portfolio.yml');
  const portfolio = existsSync(portfolioFile) ? loadYaml(portfolioFile) : null;
  const { fleet, roadmap } = mergeFleet(readJson(path.join(root, '_data/fleet.json')), registry, portfolio, site.project_groups ?? {});
  const resume = readJson(path.join(root, '_data/resume.json'));
  const features = loadYaml(path.join(root, 'features/features.yml'))?.features ?? [];
  const demosFile = path.join(root, '_data/demos.yml');
  const demos = existsSync(demosFile) ? loadYaml(demosFile) : { tours: [], diagrams: [], live: [] };
  // A tour is shown only while its recording is in public/ (recordings are built, never committed).
  const present = (url) => typeof url === 'string' && existsSync(path.join(root, 'public', url.replace(/^\//, '')));
  demos.tours = (demos.tours ?? []).filter((t) => present(t.video)).map((t) => ({ ...t, poster: present(t.poster) ? t.poster : null }));
  demos.diagrams ??= [];
  demos.live = (demos.live ?? []).filter((d) => fleet.projects.some((p) => p.name === d.project));
  const content = compile(root, site);

  const index = content.docs.map((d) => ({ ...summary(d), body: bodyPath(d.url) }));
  const routes = [];
  for (const r of APP_ROUTES) routes.push({ path: r.path, kind: 'app', title: r.title, description: r.description ?? site.description });
  for (const p of fleet.projects) {
    routes.push({ path: `/projects/${p.slug}/`, kind: 'project', title: `${p.name} — project`, description: p.description, project: p.name });
  }
  const taken = new Set(routes.map((r) => r.path));
  for (const d of content.docs) {
    if (taken.has(d.url)) continue; // an app page draws this address and reads the document as its intro
    routes.push({ path: d.url, kind: 'doc', title: d.title, description: d.description, doc: d.url, noindex: d.noindex || d.stub });
  }
  const known = new Set(routes.map((r) => r.path));
  const redirects = [...content.redirects]
    .map(([from, to]) => ({ from, to }))
    .filter((r) => !known.has(normalizeUrl(r.from)) || /\.[a-z0-9]+$/i.test(r.from));

  return {
    root,
    site,
    fleet,
    roadmap,
    resume,
    jsonResume: toJsonResume(resume, site),
    features: features.map((f) => ({ id: f.id, title: f.title, description: f.description, status: f.status, surface: f.surface ?? null, verified: f.verified?.date ?? null })),
    demos,
    docs: content.docs,
    index,
    statics: content.statics,
    routes,
    redirects,
    warnings: content.warnings,
  };
}

/** The settings the browser needs; nothing else from _data/site.yml reaches the bundle. */
export function publicSite(site) {
  const { title, tagline, description, url, locale, repository, branch, hub, social_image, logo, analytics, feedback, links } = site;
  return { title, tagline, description, url, locale, repository, branch, hub, social_image, logo, analytics, feedback, links };
}
