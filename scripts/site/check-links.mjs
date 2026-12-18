#!/usr/bin/env node
// Internal link check on the built site: every href and src that points at this
// site must resolve to a file in the build. External links are not fetched.
//
//   node scripts/site/check-links.mjs dist
//
// It reads the HTML the build wrote (each page's static content, and each
// document body under data/content/), so it sees the links a reader gets.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
if (!existsSync(path.join(dist, 'index.html'))) {
  console.error(`check-links: ${dist} is not a built site (run npm run build first)`);
  process.exit(2);
}

// Served by another deployment at the same host, or generated outside this build.
const ELSEWHERE = [/^\/bamr87(\/|$)/, /^\/README(\/|$)/, /^\/(bashcrawl|rewind-arcade|gitorio|fredgar-ai|law-ai)(\/|$)/, /^\/media\//];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === 'build' || name === 'beit-shawarma') continue; // bundles; a separately generated site with its own checks
      walk(full, out);
    } else if (/\.(html|json)$/.test(name)) out.push(full);
  }
  return out;
}

export function resolves(target) {
  const clean = decodeURIComponent(target.split(/[?#]/)[0]);
  if (!clean || clean === '/') return true;
  if (ELSEWHERE.some((re) => re.test(clean))) return true;
  const file = path.join(dist, clean);
  if (existsSync(file) && statSync(file).isFile()) return true;
  return existsSync(path.join(file, 'index.html'));
}

const broken = new Map();
let checked = 0;
for (const file of walk(dist)) {
  let text = readFileSync(file, 'utf8');
  const rel = path.relative(dist, file);
  if (file.endsWith('.json')) {
    if (!rel.startsWith(path.join('data', 'content'))) continue;
    text = JSON.parse(text).html ?? '';
  }
  for (const m of text.matchAll(/\b(?:href|src|poster)=(["'])(.*?)\1/g)) {
    const target = m[2].replace(/&amp;/g, '&');
    if (!target.startsWith('/') || target.startsWith('//')) continue;
    checked += 1;
    if (!resolves(target)) broken.set(`${target}`, [...(broken.get(target) ?? []), rel]);
  }
}

if (broken.size) {
  console.error(`check-links: ${broken.size} internal link(s) point at nothing:`);
  for (const [target, files] of broken) console.error(`  ${target}\n    in ${[...new Set(files)].slice(0, 3).join(', ')}${files.length > 3 ? ` (+${new Set(files).size - 3} more)` : ''}`);
  process.exit(1);
}
console.log(`check-links: ${checked} internal links, all resolve`);
