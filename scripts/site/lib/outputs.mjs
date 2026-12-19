// Writes what a static host needs around the built app (dist/):
//
//   one index.html per address   its own <title>, description, canonical link
//                                and link card, plus the page's content as
//                                plain HTML inside #root — so a deep link
//                                answers 200, and a reader or crawler without
//                                JavaScript still gets the page;
//   a redirect page              for every address that moved;
//   data/content/**.json         each document's body, fetched when opened;
//   feed.xml, feed/quest-log.xml Atom feeds;
//   sitemap.xml, robots.txt, 404.html, resume.json, .nojekyll;
//   assets/, beit-shawarma/      copied as they are.
import { mkdirSync, writeFileSync, readFileSync, cpSync, existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { bodyPath } from './content.mjs';
import { escapeHtml } from './markdown.mjs';

const xml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

function write(file, text) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

/** dist/<address>/index.html, or the file itself when the address names one. */
function fileFor(dist, url) {
  const clean = decodeURIComponent(url).replace(/^\/+/, '');
  if (/\.[a-z0-9]+$/i.test(clean)) return path.join(dist, clean);
  return path.join(dist, clean, 'index.html');
}

const NAV = [
  ['/', 'Home'],
  ['/projects/', 'Projects'],
  ['/pulse/', 'Pulse'],
  ['/skills/', 'Skills'],
  ['/experience/', 'Experience'],
  ['/roadmap/', 'Roadmap'],
  ['/demos/', 'Demos'],
  ['/posts/', 'Writing'],
  ['/docs/', 'Docs'],
  ['/profile/', 'Résumé'],
  ['/about/', 'About'],
];

function shell(inner) {
  const nav = NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join(' ');
  return `<div class="prerender"><nav aria-label="Site">${nav}</nav>${inner}</div>`;
}

function list(items) {
  return `<ul>${items.map((i) => `<li><a href="${escapeHtml(i.href)}">${escapeHtml(i.text)}</a>${i.note ? ` — ${escapeHtml(i.note)}` : ''}</li>`).join('')}</ul>`;
}

/** The plain-HTML body of a page, for #root before the app mounts and for readers without JavaScript. */
function prerender(route, data) {
  const { fleet, docs, resume, site } = data;
  const h1 = `<h1>${escapeHtml(route.title.split(' — ')[0])}</h1>`;
  const lede = route.description ? `<p>${escapeHtml(route.description)}</p>` : '';
  const posts = docs.filter((d) => d.collection === 'posts' && !d.stub).sort((a, b) => (a.date < b.date ? 1 : -1));
  if (route.kind === 'doc') {
    const doc = docs.find((d) => d.url === route.doc);
    const meta = [doc.author, doc.date ? doc.date.slice(0, 10) : null].filter(Boolean).join(' · ');
    return shell(`<article>${h1}${meta ? `<p>${escapeHtml(meta)}</p>` : ''}<div class="prose">${doc.html}</div></article>`);
  }
  if (route.kind === 'project') {
    const p = fleet.projects.find((x) => x.name === route.project);
    const links = [{ href: p.repo_url, text: 'Repository on GitHub' }];
    if (p.live_url) links.push({ href: p.live_url, text: 'Live site' });
    if (p.docs_url && p.docs_url !== p.live_url) links.push({ href: p.docs_url, text: 'Documentation' });
    return shell(`<article>${h1}${lede}<p>Status: ${escapeHtml(p.status)}. Stack: ${escapeHtml(p.stack.join(', ') || 'n/a')}.</p>${list(links)}</article>`);
  }
  switch (route.path) {
    case '/':
      return shell(
        `<h1>${escapeHtml(site.title)}</h1><p>${escapeHtml(site.tagline)}</p><p>${escapeHtml(resume.personalInfo.summary ?? site.description)}</p>` +
          `<h2>Featured projects</h2>${list(fleet.projects.filter((p) => p.featured).map((p) => ({ href: `/projects/${p.slug}/`, text: p.name, note: p.blurb ?? p.description })))}` +
          `<h2>Latest writing</h2>${list(posts.slice(0, 6).map((d) => ({ href: d.url, text: d.title })))}`,
      );
    case '/projects/':
      return shell(h1 + lede + list(fleet.projects.map((p) => ({ href: `/projects/${p.slug}/`, text: p.name, note: p.description }))));
    case '/posts/':
      return shell(h1 + lede + list(posts.map((d) => ({ href: d.url, text: d.title, note: d.date?.slice(0, 10) }))));
    case '/quest-log/':
      return shell(h1 + lede + list(posts.filter((d) => d.categories.includes('quest-log')).map((d) => ({ href: d.url, text: d.title }))));
    case '/profile/':
    case '/experience/':
      return shell(
        h1 + `<p>${escapeHtml(resume.personalInfo.summary ?? '')}</p>` +
          `<ul>${resume.experience.map((e) => `<li><strong>${escapeHtml(e.position)}</strong>, ${escapeHtml(e.company)} (${escapeHtml(e.startDate)} to ${escapeHtml(e.endDate || 'present')})</li>`).join('')}</ul>` +
          (route.path === '/profile/' ? '<p><a href="/resume.json">This résumé as JSON Resume</a></p>' : ''),
      );
    case '/notes/':
    case '/notebooks/':
    case '/hobbies/': {
      const key = route.path.replace(/\//g, '');
      return shell(h1 + lede + list(docs.filter((d) => d.collection === key && !d.stub && d.url !== route.path).map((d) => ({ href: d.url, text: d.title }))));
    }
    case '/docs/':
      return shell(
        h1 + lede +
          list(fleet.projects.filter((p) => p.docs_url || p.live_url).map((p) => ({ href: p.docs_url ?? p.live_url, text: `${p.name} documentation` }))) +
          list(docs.filter((d) => (d.collection === 'repo' || d.collection === 'library') && !d.stub).map((d) => ({ href: d.url, text: d.title }))),
      );
    default:
      return shell(h1 + lede);
  }
}

function head(route, data) {
  const { site } = data;
  const url = site.url + route.path;
  const doc = route.kind === 'doc' ? data.docs.find((d) => d.url === route.doc) : null;
  const image = site.url + (doc?.image ?? site.social_image);
  const description = route.description ?? site.description;
  const lines = [
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<meta property="og:site_name" content="${escapeHtml(site.title)}">`,
    `<meta property="og:title" content="${escapeHtml(route.title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:type" content="${doc?.collection === 'posts' ? 'article' : 'website'}">`,
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ];
  if (route.noindex) lines.push('<meta name="robots" content="noindex">');
  let ld = null;
  if (doc?.collection === 'posts') {
    ld = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: doc.title,
      description,
      datePublished: doc.date,
      dateModified: doc.lastmod ?? doc.date,
      author: { '@type': 'Person', name: doc.author ?? site.title, url: `${site.url}/profile/` },
      mainEntityOfPage: url,
      image,
    };
  } else if (route.path === '/' || route.path === '/profile/') {
    ld = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.title,
      jobTitle: site.tagline,
      url: site.url,
      sameAs: site.links.map((l) => l.url),
    };
  }
  // JSON-LD is data, not script the browser runs, so the page's script-src policy does not apply to it.
  if (ld) lines.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  return lines.join('\n  ');
}

export function page(template, route, data) {
  const title = route.path === '/' ? route.title : `${route.title} | ${data.site.title}`;
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(route.description ?? data.site.description)}">`)
    .replace('<!--site:head-->', head(route, data))
    .replace('<!--site:prerender-->', prerender(route, data));
}

function redirectPage(to, site) {
  const target = /^https?:/.test(to) ? to : site.url + to;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Moved</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${escapeHtml(target)}">
  <meta http-equiv="refresh" content="0; url=${escapeHtml(to)}">
</head>
<body>
  <p>This page moved to <a href="${escapeHtml(to)}">${escapeHtml(to)}</a>.</p>
</body>
</html>
`;
}

export function atom({ site, title, feedPath, entries, updated }) {
  const items = entries
    .map(
      (d) => `  <entry>
    <title>${xml(d.title)}</title>
    <link href="${xml(site.url + d.url)}" rel="alternate" type="text/html"/>
    <id>${xml(site.url + d.url)}</id>
    <published>${xml(d.date)}</published>
    <updated>${xml(d.lastmod ?? d.date)}</updated>
    <author><name>${xml(d.author ?? site.title)}</name></author>
${d.categories.concat(d.tags).map((c) => `    <category term="${xml(c)}"/>`).join('\n')}
    <summary>${xml(d.description ?? '')}</summary>
  </entry>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${xml(title)}</title>
  <link href="${xml(site.url + feedPath)}" rel="self" type="application/atom+xml"/>
  <link href="${xml(site.url)}/" rel="alternate" type="text/html"/>
  <id>${xml(site.url + feedPath)}</id>
  <updated>${xml(updated)}</updated>
  <author><name>${xml(site.title)}</name></author>
${items}
</feed>
`;
}

export function sitemap(site, routes, lastmodOf) {
  const rows = routes
    .filter((r) => !r.noindex)
    .map((r) => {
      const mod = lastmodOf(r);
      return `  <url><loc>${xml(site.url + encodeURI(r.path))}</loc>${mod ? `<lastmod>${xml(mod.slice(0, 10))}</lastmod>` : ''}</url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

/**
 * @param {string} dist  the built app (Vite's outDir); its index.html is the template
 * @param {object} data  gather()'s result
 */
export function writeOutputs(dist, data) {
  const { root, site, docs, routes, redirects } = data;
  const template = readFileSync(path.join(dist, 'index.html'), 'utf8');
  let pages = 0;

  for (const route of routes) {
    write(fileFor(dist, route.path), page(template, route, data));
    pages += 1;
  }
  write(
    path.join(dist, '404.html'),
    page(template, { path: '/404.html', kind: 'app', title: 'Page not found', description: 'That address is not on this site. Search, or pick a section.', noindex: true }, data),
  );

  for (const r of redirects) write(fileFor(dist, r.from.endsWith('/') || /\.[a-z0-9]+$/i.test(r.from) ? r.from : `${r.from}/`), redirectPage(r.to, site));

  for (const d of docs) {
    write(path.join(dist, 'data/content', bodyPath(d.url)), JSON.stringify({ url: d.url, html: d.html, toc: d.toc, newer: d.newer ?? null, older: d.older ?? null }));
  }

  const posts = docs.filter((d) => d.collection === 'posts' && !d.stub && !d.noindex).sort((a, b) => (a.date < b.date ? 1 : -1));
  const updated = posts[0]?.lastmod ?? posts[0]?.date ?? '1970-01-01T00:00:00.000Z';
  write(path.join(dist, 'feed.xml'), atom({ site, title: `${site.title} — writing`, feedPath: '/feed.xml', entries: posts.slice(0, 30), updated }));
  const quests = posts.filter((d) => d.categories.includes('quest-log'));
  write(path.join(dist, 'feed/quest-log.xml'), atom({ site, title: `${site.title} — the Quest Log`, feedPath: '/feed/quest-log.xml', entries: quests, updated: quests[0]?.lastmod ?? updated }));

  const docBy = new Map(docs.map((d) => [d.url, d]));
  write(path.join(dist, 'sitemap.xml'), sitemap(site, routes, (r) => (r.kind === 'doc' ? docBy.get(r.doc)?.lastmod : r.kind === 'app' ? null : data.fleet.generated_at)));
  write(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /beit-shawarma/\n\nSitemap: ${site.url}/sitemap.xml\n`);
  write(path.join(dist, 'resume.json'), JSON.stringify(data.jsonResume, null, 2) + '\n');
  // GitHub Pages must serve the files as they are (folders that start with an underscore included).
  write(path.join(dist, '.nojekyll'), '');

  for (const dir of ['assets', 'beit-shawarma']) {
    const from = path.join(root, dir);
    if (existsSync(from)) cpSync(from, path.join(dist, dir), { recursive: true, filter: (src) => !path.basename(src).startsWith('.') });
  }
  for (const s of data.statics) {
    const to = path.join(dist, s.to);
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(s.file, to);
  }
  return { pages, redirects: redirects.length, documents: docs.length };
}
