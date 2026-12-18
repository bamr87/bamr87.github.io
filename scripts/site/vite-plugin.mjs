// The site's build, as one Vite plugin.
//
//   * `virtual:site/*`  the data the app is drawn from (settings, fleet, résumé,
//                       the content index, roadmap, demos, features), compiled
//                       from _data/ and the Markdown collections;
//   * dev server        document bodies, feeds and /assets, served from memory
//                       and the repo, so `npm run dev` needs no build step;
//   * build             after Vite writes dist/, outputs.mjs adds a static page
//                       per address, redirects, feeds, the sitemap and the
//                       copied folders;
//   * the Content-Security-Policy, as a <meta> (GitHub Pages cannot send headers).
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { gather, publicSite } from './lib/build.mjs';
import { bodyPath } from './lib/content.mjs';
import { atom, writeOutputs } from './lib/outputs.mjs';

const PREFIX = 'virtual:site/';
const RESOLVED = '\0' + PREFIX;

const CSP = [
  "default-src 'self'",
  // The page's own scripts, and Google's tag once a visitor accepts analytics.
  "script-src 'self' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://api.github.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  // Same-origin frames only: the hub's diagrams and the fleet apps published under this host.
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://github.com",
].join('; ');

const TYPES = { '.json': 'application/json', '.xml': 'application/xml', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.txt': 'text/plain' };

export function sitePlugin({ root }) {
  let data;
  let outDir = 'dist';
  let isBuild = false;
  const load = () => {
    data = gather(root);
    for (const w of data.warnings.filter((x) => !/missing image|liquid dropped/.test(x))) console.warn(`site: ${w}`);
    const quiet = data.warnings.length - data.warnings.filter((x) => !/missing image|liquid dropped/.test(x)).length;
    if (quiet && isBuild) console.warn(`site: ${quiet} content notices (missing images, unresolved Liquid) — run \`node scripts/site/report.mjs\` to list them`);
    return data;
  };
  const modules = () => ({
    meta: { site: publicSite(data.site), routes: data.routes.filter((r) => r.kind === 'app').map(({ path: p, title, description }) => ({ path: p, title, description })), redirects: data.redirects },
    fleet: data.fleet,
    roadmap: data.roadmap,
    resume: data.resume,
    content: data.index,
    features: data.features,
    demos: data.demos,
  });

  return {
    name: 'portfolio-site',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === 'build';
    },
    buildStart() {
      load();
    },
    resolveId(id) {
      if (id.startsWith(PREFIX)) return RESOLVED + id.slice(PREFIX.length);
      return null;
    },
    load(id) {
      if (!id.startsWith(RESOLVED)) return null;
      if (!data) load();
      const name = id.slice(RESOLVED.length);
      const value = modules()[name];
      if (value === undefined) this.error(`unknown site module: ${PREFIX}${name}`);
      return `export default ${JSON.stringify(value)};`;
    },
    transformIndexHtml(html) {
      return isBuild ? html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="${CSP}">`) : html;
    },
    configureServer(server) {
      load();
      const refresh = (file) => {
        if (!/(\/_data\/|\/pages\/|\/docs\/|\/features\/)/.test(file.split(path.sep).join('/'))) return;
        load();
        for (const [id, mod] of server.moduleGraph.idToModuleMap) if (id.startsWith(RESOLVED)) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.add([path.join(root, '_data'), path.join(root, 'pages'), path.join(root, 'docs')]);
      server.watcher.on('change', refresh).on('add', refresh).on('unlink', refresh);
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0]);
        const send = (type, body) => {
          res.setHeader('content-type', type);
          res.end(body);
        };
        if (url.startsWith('/data/content/')) {
          const doc = data.docs.find((d) => `/data/content/${bodyPath(d.url)}` === url);
          if (!doc) return next();
          return send('application/json', JSON.stringify({ url: doc.url, html: doc.html, toc: doc.toc, newer: doc.newer ?? null, older: doc.older ?? null }));
        }
        if (url === '/resume.json') return send('application/json', JSON.stringify(data.jsonResume, null, 2));
        if (url === '/feed.xml' || url === '/feed/quest-log.xml') {
          const posts = data.docs.filter((d) => d.collection === 'posts' && !d.stub).sort((a, b) => (a.date < b.date ? 1 : -1));
          const entries = url === '/feed.xml' ? posts.slice(0, 30) : posts.filter((d) => d.categories.includes('quest-log'));
          return send('application/xml', atom({ site: data.site, title: data.site.title, feedPath: url, entries, updated: entries[0]?.date ?? '' }));
        }
        if (url.startsWith('/assets/') || url.startsWith('/beit-shawarma/')) {
          let file = path.join(root, url);
          if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
          if (!existsSync(file)) return next();
          res.setHeader('content-type', TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
          return createReadStream(file).pipe(res);
        }
        return next();
      });
    },
    closeBundle() {
      if (!isBuild || !existsSync(path.join(outDir, 'index.html'))) return;
      const out = writeOutputs(outDir, data);
      console.log(`site: ${out.pages} pages, ${out.documents} documents, ${out.redirects} redirects → ${path.relative(root, outDir)}/`);
    },
  };
}
