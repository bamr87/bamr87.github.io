#!/usr/bin/env node
// Prints what the content compiler found: how many documents per collection,
// the stubs, and every notice (a missing image, Liquid it could not resolve,
// a post without a date in its name). Read-only.
//
//   node scripts/site/report.mjs            # the summary
//   node scripts/site/report.mjs --all      # every notice
//   node scripts/site/report.mjs <text>     # notices whose text or file contains <text>
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gather } from './lib/build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = process.argv[2];
const data = gather(root);

const by = {};
for (const d of data.docs) by[d.collection] = (by[d.collection] ?? 0) + 1;
console.log(`${data.docs.length} documents, ${data.routes.length} addresses, ${data.redirects.length} redirects`);
console.log(Object.entries(by).map(([k, n]) => `  ${k}: ${n}`).join('\n'));

const stubs = data.docs.filter((d) => d.stub);
console.log(`\n${stubs.length} stubs (served, not listed):`);
for (const d of stubs) console.log(`  ${String(d.words).padStart(3)} words  ${d.source}`);

const kinds = {};
for (const w of data.warnings) {
  const kind = /missing (image|media)/.test(w) ? 'missing image' : /liquid dropped/.test(w) ? 'unresolved Liquid' : 'other';
  kinds[kind] = (kinds[kind] ?? 0) + 1;
}
console.log(`\n${data.warnings.length} notices: ${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ') || 'none'}`);
const shown = arg === '--all' ? data.warnings : arg ? data.warnings.filter((w) => w.includes(arg)) : data.warnings.filter((w) => !/missing (image|media)|liquid dropped/.test(w));
for (const w of shown) console.log(`  ${w}`);
if (!arg) console.log('\n(--all lists every notice; pass some text to filter)');
