// Reads the Markdown collections named in _data/site.yml and returns one
// record per published document: its address, its normalised front matter and
// its rendered HTML. It also returns the redirects that keep every address the
// Jekyll site served answering (legacy permalinks, `redirect_from:`).
//
// Rules, each one a decision recorded in docs/CONTENT.md:
//   * `published: false` unpublishes; nothing else does (`draft:` is editorial).
//   * A post needs a date in its file name or its front matter.
//   * Categories and tags are lists of lower-case slugs, folded through
//     `taxonomy_aliases`; a post inherits its sub-folder as a category.
//   * A document under `stub_words` words is a stub: served, but unlisted.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { load as yamlLoad } from 'js-yaml';
import { render, slugify, excerpt } from './markdown.mjs';

const POST_NAME = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/;

export function loadYaml(file) {
  return yamlLoad(readFileSync(file, 'utf8'));
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const pad = (n) => String(n).padStart(2, '0');

/** A front-matter date in any of the forms the content uses → a Date, or null. */
export function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== 'string' || !value.trim()) return null;
  // 'YYYY-MM-DD HH:MM:SS' with no zone is read as UTC, as Jekyll on Pages reads it.
  const s = value.trim().replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}(?::\d{2})?)$/, '$1T$2Z');
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00Z` : s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Categories or tags as written (a list, one string, a space-separated string) → slugs, aliases folded. */
export function taxonomy(values, aliases = {}) {
  const flat = [values].flat(Infinity).filter((v) => v != null && v !== '');
  const out = [];
  for (const raw of flat) {
    for (const piece of typeof raw === 'string' && !raw.includes(',') ? [raw] : String(raw).split(',')) {
      let slug = slugify(piece);
      if (slug in aliases) slug = aliases[slug];
      if (slug && !out.includes(slug)) out.push(slug);
    }
  }
  return out;
}

const titleize = (slug) => slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** `/a/b` or `a/b/` → `/a/b/`; a path that names a file (has an extension) is left alone. */
export function normalizeUrl(url) {
  let u = `/${String(url).trim().replace(/^\/+/, '')}`;
  if (!/\.[a-z0-9]+$/i.test(u) && !u.endsWith('/')) u += '/';
  return u.replace(/\/{2,}/g, '/');
}

function fill(pattern, parts) {
  return normalizeUrl(pattern.replace(/:(\w+)/g, (_, k) => parts[k] ?? ''));
}

/** Preview/teaser paths were written relative to the theme's /assets folder. */
export function assetUrl(src) {
  if (!src || typeof src !== 'string') return null;
  if (/^(https?:)?\/\//.test(src)) return src;
  let s = src.trim().replace(/^(\.\.\/)+/, '/').replace(/^\.\//, '/');
  if (!s.startsWith('/')) s = `/${s}`;
  if (!s.startsWith('/assets/')) s = `/assets${s}`;
  return s;
}

/**
 * @param {string} root  repository root
 * @param {object} site  parsed _data/site.yml
 */
export function compile(root, site) {
  const aliases = site.taxonomy_aliases ?? {};
  const warnings = [];
  const docs = [];
  const statics = []; // non-Markdown files that live beside content (notebooks, snippets)
  const redirects = new Map(Object.entries(site.redirects ?? {}).map(([from, to]) => [from, to]));
  const bySource = new Map();
  const authors = loadYaml(path.join(root, '_data/authors.yml')) ?? {};

  const exists = (url) => existsSync(path.join(root, decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\//, '')));

  const entries = [];
  for (const [key, cfg] of Object.entries(site.collections ?? {})) {
    const dir = path.join(root, cfg.dir);
    for (const file of walk(dir)) {
      const rel = path.relative(dir, file).split(path.sep).join('/');
      if (rel.split('/').some((seg) => seg.startsWith('_'))) continue; // templates, nested config
      if (!/\.(md|markdown)$/i.test(file)) {
        if (/\.(ipynb|py|rb|sh|txt|json|csv)$/i.test(file) && cfg.url) statics.push({ file, to: `${key === 'repo' ? 'docs' : key}/${rel}` });
        continue;
      }
      entries.push({ key, cfg, file, rel });
    }
  }
  for (const rel of site.pages ?? []) entries.push({ key: 'pages', cfg: { label: 'Pages', url: '/:slug/' }, file: path.join(root, rel), rel: path.basename(rel) });

  // Pass 1: front matter and addresses, so links between documents can be resolved in pass 2.
  for (const e of entries) {
    const source = path.relative(root, e.file).split(path.sep).join('/');
    const parsed = matter(readFileSync(e.file, 'utf8'));
    const fm = parsed.data ?? {};
    if (fm.published === false) continue;

    const base = path.basename(e.rel).replace(/\.(md|markdown)$/i, '');
    const folder = path.dirname(e.rel) === '.' ? '' : path.dirname(e.rel);
    let slug = slugify(base);
    let date = toDate(fm.date);
    if (e.cfg.dated) {
      // A post is named YYYY-MM-DD-title.md. A file without the date was never published, and still is not.
      const m = POST_NAME.exec(base);
      if (!m) {
        warnings.push(`${source}: a post's file name starts with its date (YYYY-MM-DD-title.md); not published`);
        continue;
      }
      slug = slugify(m[4]);
      date = date ?? toDate(`${m[1]}-${m[2]}-${m[3]}`);
      // Only a post's address follows front matter `slug:`; elsewhere the file name decides, as it always did.
      if (typeof fm.slug === 'string' && fm.slug.trim()) slug = slugify(fm.slug);
    }
    const isIndex = /^(index|readme)$/i.test(base);
    if (isIndex) slug = '';

    const parts = {
      slug,
      path: [folder, isIndex ? '' : e.key === 'repo' ? base.toLowerCase() : base].filter(Boolean).join('/'),
      year: date ? String(date.getUTCFullYear()) : '',
      month: date ? pad(date.getUTCMonth() + 1) : '',
      day: date ? pad(date.getUTCDate()) : '',
    };
    let url;
    if (typeof fm.permalink === 'string' && fm.permalink.trim()) url = normalizeUrl(fm.permalink);
    else if (isIndex && e.key !== 'repo') url = normalizeUrl(`${e.cfg.url.split(':')[0]}${folder ? `${slugify(folder)}/` : ''}`);
    else url = fill(e.cfg.url, e.key === 'repo' ? { ...parts, path: parts.path.toLowerCase() } : parts);
    if (e.key === 'repo' && source === 'docs/README.md') url = '/docs/repository/';

    const legacy = [];
    if (e.cfg.legacy && !fm.permalink && !isIndex) legacy.push(fill(e.cfg.legacy, parts));
    for (const from of [fm.redirect_from].flat().filter(Boolean)) legacy.push(String(from));

    const categories = taxonomy([fm.categories, fm.category, e.cfg.dated && folder ? folder.split('/') : []], aliases);
    const tags = taxonomy([fm.tags], aliases);

    const doc = {
      url,
      source,
      collection: e.key,
      section: e.cfg.label,
      title: String(fm.title ?? fm.name ?? titleize(slug || folder.split('/').pop() || e.key)).trim(),
      subtitle: typeof fm['sub-title'] === 'string' ? fm['sub-title'].trim() : typeof fm.subtitle === 'string' ? fm.subtitle.trim() : null,
      description: typeof fm.description === 'string' && fm.description.trim() ? fm.description.trim() : null,
      date: date ? date.toISOString() : null,
      lastmod: (toDate(fm.lastmod) ?? date)?.toISOString() ?? null,
      author: authors[fm.author ?? site.author]?.name ?? null,
      categories,
      tags,
      image: assetUrl(fm.preview ?? fm.image?.path ?? (typeof fm.image === 'string' ? fm.image : null) ?? fm.teaser),
      featured: fm.featured === true,
      noindex: fm.sitemap === false || fm.noindex === true,
      _body: parsed.content,
      _fm: fm,
      _legacy: legacy,
    };
    if (doc.image && doc.image.startsWith('/') && !exists(doc.image)) {
      warnings.push(`${source}: preview image ${doc.image} does not exist`);
      doc.image = null;
    }
    docs.push(doc);
    bySource.set(source, doc);
  }

  // Two files claiming one address: the first (path order) keeps it, the other is reported.
  const byUrl = new Map();
  for (const doc of [...docs]) {
    if (byUrl.has(doc.url)) {
      warnings.push(`${doc.source}: address ${doc.url} is already taken by ${byUrl.get(doc.url).source}; not published`);
      docs.splice(docs.indexOf(doc), 1);
      bySource.delete(doc.source);
    } else byUrl.set(doc.url, doc);
  }

  // Pass 2: render.
  for (const doc of docs) {
    const dir = path.posix.dirname(doc.source);
    const link = (href) => {
      if (!href || /^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) return href;
      const [target, hash = ''] = href.split('#');
      const suffix = hash ? `#${hash}` : '';
      if (/\.(md|markdown)$/i.test(target)) {
        const resolved = target.startsWith('/') ? target.slice(1) : path.posix.normalize(path.posix.join(dir, decodeURIComponent(target)));
        const hit = bySource.get(resolved);
        if (hit) return hit.url + suffix;
        if (existsSync(path.join(root, resolved))) return `https://github.com/${site.repository}/blob/${site.branch}/${resolved}${suffix}`;
        return href;
      }
      if (target.startsWith('/')) {
        const norm = normalizeUrl(target);
        return (redirects.get(norm) ?? redirects.get(target) ?? (byUrl.has(norm) ? norm : target)) + suffix;
      }
      // A relative link to a repository file that is not a page: point at GitHub.
      const resolved = path.posix.normalize(path.posix.join(dir, decodeURIComponent(target)));
      if (!resolved.startsWith('..') && existsSync(path.join(root, resolved)) && !/\.(png|jpe?g|gif|svg|webp|mp4)$/i.test(resolved)) {
        return `https://github.com/${site.repository}/blob/${site.branch}/${resolved}${suffix}`;
      }
      return href;
    };
    const image = (src) => {
      if (!src) return null;
      if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) return src.startsWith('http://') ? src.replace(/^http:/, 'https:') : src;
      let s = decodeURIComponent(src);
      if (/^(\.\.\/)+assets\//.test(s)) s = s.replace(/^(\.\.\/)+/, '/');
      else if (!s.startsWith('/')) s = `/${path.posix.normalize(path.posix.join(dir, s))}`;
      return exists(s) ? encodeURI(s) : null;
    };
    const vars = {
      site: { ...site, github_user: site.repository.split('/')[0], baseurl: '', email: null, domain: new URL(site.url).hostname },
      page: { ...doc._fm, url: doc.url, title: doc.title, path: doc.source },
    };
    const out = render(doc._body, { vars, link, image, plain: site.collections?.[doc.collection]?.plain === true });
    for (const w of out.warnings) warnings.push(`${doc.source}: ${w}`);
    doc.html = out.html;
    doc.toc = out.toc.length >= 3 ? out.toc : [];
    doc.words = out.words;
    doc.minutes = Math.max(1, Math.round(out.words / (site.words_per_minute ?? 200)));
    // A stub has almost no words and almost no pictures (a picture counts for fifteen words).
    doc.stub = out.words + 15 * out.images.length < (site.stub_words ?? 40) && doc.url.split('/').filter(Boolean).length > 1;
    if (!doc.description) doc.description = excerpt(out.plain) || null;
    if (!doc.image) doc.image = out.images.find((s) => s.startsWith('/assets/')) ?? null;
    for (const from of doc._legacy) {
      const key = from.endsWith('/') || /\.[a-z0-9]+$/i.test(from) ? from : from;
      if (key !== doc.url && !byUrl.has(normalizeUrl(key))) redirects.set(key, doc.url);
    }
    delete doc._body;
    delete doc._fm;
    delete doc._legacy;
  }

  // Posts newest first; previous/next within the posts, and within each series (a shared category such as quest-log).
  const posts = docs.filter((d) => d.collection === 'posts').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.url.localeCompare(b.url)));
  const listed = posts.filter((p) => !p.stub);
  listed.forEach((p, i) => {
    p.newer = listed[i - 1] ? { url: listed[i - 1].url, title: listed[i - 1].title } : null;
    p.older = listed[i + 1] ? { url: listed[i + 1].url, title: listed[i + 1].title } : null;
  });
  for (const series of site.series ?? ['quest-log', 'badwill-impairment']) {
    const run = listed.filter((p) => p.categories.includes(series)).reverse(); // oldest first
    run.forEach((p, i) => {
      p.series = {
        key: series,
        index: i + 1,
        total: run.length,
        prev: run[i - 1] ? { url: run[i - 1].url, title: run[i - 1].title } : null,
        next: run[i + 1] ? { url: run[i + 1].url, title: run[i + 1].title } : null,
      };
    });
  }

  // A redirect must not shadow a real page, and must point at something that exists or is a route the app owns.
  for (const [from] of [...redirects]) if (byUrl.has(normalizeUrl(from)) && !/\.[a-z0-9]+$/i.test(from)) redirects.delete(from);

  return { docs, redirects, statics, warnings };
}

/** What lists, search and cards need: everything but the body. */
export function summary(doc) {
  const { html: _html, toc: _toc, newer: _n, older: _o, ...rest } = doc;
  return rest;
}

/** The file a document's body is published at (under /data/content/). */
export function bodyPath(url) {
  const clean = url.replace(/^\/|\/$/g, '') || 'index';
  return `${clean.split('/').map((s) => slugify(s) || 'x').join('/')}.json`;
}
