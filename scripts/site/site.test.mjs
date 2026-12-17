// Tests for the build: the Markdown dialect reader, address rules, and the
// whole site as gathered from this repository's own files.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import Ajv from 'ajv-draft-04';
import { beforeAll, describe, expect, it } from 'vitest';
import { excerpt, headingId, kramdown, liquid, neutralise, render, slugify } from './lib/markdown.mjs';
import { assetUrl, bodyPath, normalizeUrl, taxonomy, toDate } from './lib/content.mjs';
import { gather, mergeFleet, toJsonResume } from './lib/build.mjs';
import { atom, page, sitemap } from './lib/outputs.mjs';
import { buildFleet, buildResume, summarize } from './sync-fleet.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');

describe('the Jekyll dialect', () => {
  it('keeps raw blocks literal and turns highlight blocks into fences', () => {
    const { text, dropped } = liquid('a {% raw %}{{ page.title }} {% if x %}{% endraw %} b\n{% highlight ruby %}\nputs 1\n{% endhighlight %}');
    expect(text).toContain('{{ page.title }} {% if x %}');
    expect(text).toContain('```ruby\nputs 1\n```');
    expect(dropped).toEqual([]);
  });

  it('resolves site and page variables and the url filters', () => {
    const vars = { site: { url: 'https://example.test', title: 'T' }, page: { username: null } };
    expect(liquid('{{ site.title }} at {{ "/a.png" | relative_url }} / {{ "/a" | absolute_url }}', vars).text).toBe('T at /a.png / https://example.test/a');
    expect(liquid("{{ page.username | default: 'you' }}", vars).text).toBe('you');
  });

  it('drops what it cannot evaluate, and says so', () => {
    const { text, dropped } = liquid('before {% for p in site.posts %}{{ p.title }}{% endfor %} after {% include x.html %}{{ site.data.ruby.min }}', { site: {} });
    expect(text.replace(/\s+/g, ' ').trim()).toBe('before after');
    expect(dropped).toEqual(['{% for %} block', '{% include %}', '{{ site.data.ruby.min }}']);
  });

  it('removes kramdown attribute lists and extension tags', () => {
    expect(kramdown('text{: .note}\n\n{:toc}\n\n![a](b.png){: .img-fluid loading="lazy" }\n{::nomarkdown}\nx\n{:/nomarkdown}')).toBe('text\n\n![a](b.png)\n\nx\n');
  });

  it('neutralises live embeds', () => {
    const out = neutralise('<p onclick="x()">a</p><script src="https://cdn.test/x.js"></script><style>p{}</style><iframe src="https://books.google.com/ngrams/x" width="9"></iframe><iframe src="javascript:alert(1)"></iframe>');
    expect(out).not.toMatch(/<script|<style|<iframe|onclick/);
    expect(out).toContain('href="https://books.google.com/ngrams/x"');
    expect(out).toContain('open it on books.google.com');
  });
});

describe('rendering', () => {
  it('numbers headings one level down, builds the contents and highlights code', () => {
    const out = render('# One\n\n## Two things\n\n## Two things\n\n```js\nconst a = 1;\n```\n');
    expect(out.html).toContain('<h2 id="one">');
    expect(out.html).toContain('<h3 id="two-things">');
    expect(out.html).toContain('<h3 id="two-things-1">');
    expect(out.html).toContain('class="hljs language-js"');
    expect(out.toc.map((t) => t.id)).toEqual(['two-things', 'two-things-1']);
  });

  it('rewrites links and images through the page context, and reports a missing image', () => {
    const out = render('[a](other.md) [b](https://x.test) ![pic](/assets/here.png) ![gone](/assets/nope.png)', {
      link: (h) => (h === 'other.md' ? '/notes/other/' : h),
      image: (s) => (s.includes('nope') ? null : s),
    });
    expect(out.html).toContain('href="/notes/other/"');
    expect(out.html).toContain('href="https://x.test" rel="noopener"');
    expect(out.html).toContain('<img src="/assets/here.png" alt="pic" loading="lazy"');
    expect(out.html).toContain('[image: gone]');
    expect(out.warnings).toEqual(['missing image: /assets/nope.png']);
    expect(out.images).toEqual(['/assets/here.png']);
  });

  it('sanitises with a parser, so nested or malformed markup leaves nothing behind', () => {
    const out = render('<scr<script>ipt>alert(1)</scr</script>ipt>\n\n<img src="/assets/a.png" onerror="alert(1)">\n\n<a href="javascript:alert(1)">x</a>\n\n<div name="getElementById" id="dataLayer" style="position:fixed">d</div>', { image: (s) => s });
    expect(out.html).not.toMatch(/<script|onerror|javascript:|style=|name=|dataLayer/i);
    expect(neutralise('<ifr<iframe src="https://a.test/x"></iframe>ame src="https://b.test/y"></iframe>')).not.toMatch(/<iframe/i);
  });

  it('keeps the anchors of ordinary headings and never lets an id name a global', () => {
    const out = render('## Title\n\n## Links\n\n## Process\n\n## Location');
    expect(out.html).toContain('<h3 id="title">');
    expect(out.html).toContain('<h3 id="links">');
    expect(out.html).toContain('<h3 id="location">');
    expect(out.html).toContain('<h3 id="process-section">');
    expect(out.toc.map((t) => t.id)).toEqual(['title', 'links', 'process-section', 'location']);
    expect(out.toc[0].text).toBe('Title');
    expect(render('## Q&A <em>and</em> "more"').toc[0]).toMatchObject({ id: 'qa-and-more', text: 'Q&A and "more"' });
  });

  it('wraps tables so a wide one scrolls inside its own box', () => {
    const table = render('| a | b |\n| --- | ---: |\n| 1 | 2 |').html;
    expect(table).toContain('<div class="table-wrap"><table>');
    expect(table).toContain('<td data-align="right">2</td>');
  });

  it('counts words without code, and cuts an excerpt on a sentence', () => {
    expect(render('One two three.\n\n```\nfour five\n```').words).toBe(3);
    expect(excerpt(`${'Short sentence here. '.repeat(12)}`, 60)).toBe('Short sentence here. Short sentence here.');
  });
});

describe('addresses and front matter', () => {
  it('slugifies as Jekyll does', () => {
    expect(slugify("sec's-edgar-database")).toBe('sec-s-edgar-database');
    expect(slugify('html_md_doc_scrapper')).toBe('html-md-doc-scrapper');
    expect(slugify('What is my PiDentity_')).toBe('what-is-my-pidentity');
    expect(headingId('What it is, and who it is for', new Set())).toBe('what-it-is-and-who-it-is-for');
  });

  it('normalises addresses and asset paths', () => {
    expect(normalizeUrl('about/contributing')).toBe('/about/contributing/');
    expect(normalizeUrl('/feed.xml')).toBe('/feed.xml');
    expect(assetUrl('/images/quest-log/x/preview.png')).toBe('/assets/images/quest-log/x/preview.png');
    expect(assetUrl('../../assets/images/a.png')).toBe('/assets/images/a.png');
    expect(assetUrl('https://x.test/a.png')).toBe('https://x.test/a.png');
    expect(bodyPath('/posts/2026/11/02/quest-log-bamr87/')).toBe('posts/2026/11/02/quest-log-bamr87.json');
  });

  it('reads every date form the content uses', () => {
    expect(toDate('2024-06-16 20:12:52')?.toISOString()).toBe('2024-06-16T20:12:52.000Z');
    expect(toDate('2021-12-06T01:41:06.227Z')?.getUTCFullYear()).toBe(2021);
    expect(toDate('2024-05-28')?.toISOString()).toBe('2024-05-28T00:00:00.000Z');
    expect(toDate('')).toBeNull();
    expect(toDate(true)).toBeNull();
  });

  it('folds categories and tags, however they were written', () => {
    const aliases = { posts: '', recipies: 'recipes', gpt: 'ai-generated' };
    expect(taxonomy(['Posts', 'recipies'], aliases)).toEqual(['recipes']);
    expect(taxonomy(['gpt', ['Serverless', 'AWS']], aliases)).toEqual(['ai-generated', 'serverless', 'aws']);
    expect(taxonomy(['How-To', null, 'How-To'])).toEqual(['how-to']);
  });
});

describe('fleet and résumé', () => {
  const registry = [
    { name: 'app', slug: 'app', repo_url: 'https://github.com/bamr87/app', description: ' An  app. ', stack: ['python'], category: 'full-stack-ai', status: 'active', frontend: { type: 'app', framework: 'react' } },
    { name: 'placed', repo_url: 'https://github.com/bash-365/placed', description: 'x', category: 'docs', frontend: { type: 'none' } },
  ];
  const portfolio = { groups: [{ key: 'ai', heading: '🤖 AI applications', blurb: 'b' }], members: { placed: 'sites' }, extra: [{ name: 'hub', repo_url: 'https://github.com/bamr87/hub', description: 'The hub', group: 'platform' }] };
  const rows = [{ name: 'app', health: 'red', commits_30d: 12, stars: 3, ci_last: 'failure', ci_pass: 40 }];

  it('joins the registry, the health rows and the portfolio groups', () => {
    const fleet = buildFleet({
      manifest: { generated_at: 't', repo: 'bamr87/bamr87', commit: 'abc', run_url: 'u' },
      fleet: { kpis: {}, rows },
      registry,
      portfolio,
      deepDive: { repos: [{ repo: 'app', status: 'done', score: 80, last_processed: '2026-11-01', next_focus: 'Next.' }], summary: { cycle: 1, processed: 1, total: 2, avg_score: 80 } },
      actions: { window_days: 14, totals: { runs: 10, workflows: 2, total_hours: 1.5, success_rate_pct: 90, repos_with_activity: 1 }, by_day: [{ date: '2026-12-01', runs: 10, total_min: 90, success_rate_pct: 90 }] },
      ai: { window_days: 14, totals: { ci_runs: 4, ci_cost_usd: 99, turns: 7, commits: 1, prs: 2, repos_active: 1 }, by_day: [{ day: '2026-12-01', runs: 4, turns: 7, cost_usd: 9 }] },
      roadmap: [{ id: 'FF-1', title: 'T', project: 'app', status: 'proposed', problem: 'P', issue_url: 'None' }],
      features: null,
    });
    const [app, placed, hub] = fleet.projects;
    expect(app).toMatchObject({ owner: 'bamr87', description: 'An app.', group: 'ai', tracked: true, health: 'red', commits_30d: 12, frontend: { type: 'app', framework: 'react' }, deep_dive: { score: 80 } });
    expect(placed).toMatchObject({ owner: 'bash-365', group: 'sites', tracked: false, frontend: null });
    expect(hub).toMatchObject({ group: 'platform', tracked: false });
    expect(fleet.groups[0].heading).toBe('AI applications');
    expect(fleet.actions.by_day[0]).toEqual({ date: '2026-12-01', runs: 10, hours: 1.5, success_rate_pct: 90 });
    expect(fleet.roadmap[0].url).toBeNull();
  });

  it('never copies spend', () => {
    const text = JSON.stringify(
      buildFleet({
        manifest: {}, fleet: { kpis: {}, rows }, registry, portfolio, deepDive: null, features: null, roadmap: [],
        actions: { window_days: 1, totals: {}, by_day: [] },
        ai: { window_days: 1, totals: { ci_cost_usd: 147.17, ci_accounted_usd: 289.83 }, by_day: [{ day: 'd', runs: 1, turns: 1, cost_usd: 8.7, accounted_usd: 29.9 }] },
      }),
    );
    expect(text).not.toMatch(/cost|usd|147\.17|289\.83|29\.9/i);
  });

  it('drops the phone number from the résumé copy', () => {
    const resume = buildResume({ personalInfo: { fullName: 'A', phone: '+1 555 0100', email: 'a@x.test' }, experience: [] });
    expect(resume.personalInfo).toEqual({ fullName: 'A', email: 'a@x.test' });
    expect(JSON.stringify(resume)).not.toContain('555');
  });

  it('applies local curation: exclusions, featured picks, group overrides', () => {
    const base = { projects: [{ name: 'a.b', group: 'ai', stars: 1, live_url: 'https://x' }, { name: 'gone', group: 'ai', stars: 0 }], roadmap: [{ id: 1 }] };
    const { fleet, roadmap } = mergeFleet(base, { exclude: ['gone'], projects: [{ repo: 'a.b', featured: true, blurb: 'B', live_url: false }] }, { projects: [{ repo: 'a.b', stars: 5, topics: ['t'] }], totals: { public_repos: 9, followers: 2 } }, { 'a.b': 'business' });
    expect(fleet.projects).toHaveLength(1);
    expect(fleet.projects[0]).toMatchObject({ slug: 'a-b', featured: true, blurb: 'B', live_url: null, stars: 5, topics: ['t'], group: 'business' });
    expect(fleet.github).toEqual({ public_repos: 9, followers: 2 });
    expect(roadmap).toEqual([{ id: 1 }]);
    expect(fleet.roadmap).toBeUndefined();
  });

  it('summarises a long field on a sentence end', () => {
    expect(summarize('A first sentence here. Then a second one that runs long.', 30)).toBe('A first sentence here.');
    expect(summarize('One. Two is a longer sentence that goes on. Three.', 30)).toBe('One. Two is a longer sentence…');
    expect(summarize('short')).toBe('short');
  });
});

describe('this site', () => {
  let data;
  beforeAll(() => {
    data = gather(root);
  });

  it('answers every address the Jekyll site served', () => {
    const legacy = readFileSync(path.join(here, 'fixtures/legacy-urls.txt'), 'utf8').split('\n').filter(Boolean);
    expect(legacy.length).toBeGreaterThanOrEqual(140);
    const pages = new Set(data.routes.map((r) => r.path));
    const moved = new Set(data.redirects.flatMap((r) => [r.from, normalizeUrl(r.from)]));
    const lost = legacy.filter((u) => {
      const p = decodeURIComponent(u);
      return !pages.has(normalizeUrl(p)) && !moved.has(p) && !moved.has(normalizeUrl(p));
    });
    expect(lost).toEqual([]);
  });

  it('gives each address to exactly one page, and sends each redirect somewhere real', () => {
    const paths = data.routes.map((r) => r.path);
    expect(paths.length).toBe(new Set(paths).size);
    const known = new Set(paths);
    const nowhere = data.redirects.filter((r) => !/^https?:/.test(r.to) && !known.has(normalizeUrl(r.to)));
    expect(nowhere).toEqual([]);
    const loops = data.redirects.filter((r) => known.has(normalizeUrl(r.from)) && !/\.[a-z0-9]+$/i.test(r.from));
    expect(loops).toEqual([]);
  });

  it('keeps the post addresses other sites link to', () => {
    const urls = new Set(data.docs.map((d) => d.url));
    for (const u of ['/posts/2026/11/01/badwill-impairment/', '/posts/2026/11/02/quest-log-bamr87/', '/posts/2026/11/02/quest-log-bamr87-github-io/', '/posts/2026/11/02/quest-log-it-journey/', '/posts/2024/03/06/auto-hide-navbar/', '/posts/2024/04/13/sec-s-edgar-database/']) {
      expect(urls.has(u), u).toBe(true);
    }
  });

  it('gives every document a title, an address and a body, and every post a date', () => {
    for (const d of data.docs) {
      expect(d.title, d.source).toBeTruthy();
      expect(d.url, d.source).toMatch(/^\/.*\/$/);
      expect(typeof d.html, d.source).toBe('string');
      if (d.collection === 'posts') expect(d.date, d.source).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it('leaves no script, frame or inline handler in any document', () => {
    for (const d of data.docs) expect(d.html, d.source).not.toMatch(/<script|<iframe|<style|\son\w+=/i);
  });

  it('chains the Quest Log series in order', () => {
    const quests = data.docs.filter((d) => d.series?.key === 'quest-log').sort((a, b) => a.series.index - b.series.index);
    expect(quests.length).toBeGreaterThanOrEqual(3);
    expect(quests[0].series.prev).toBeNull();
    expect(quests[0].series.next.url).toBe(quests[1].url);
    expect(quests.at(-1).series.next).toBeNull();
    expect(quests.every((q) => q.series.total === quests.length)).toBe(true);
  });

  it('shows every repository of the fleet once, each with a page', () => {
    const names = data.fleet.projects.map((p) => p.name);
    expect(names.length).toBeGreaterThan(30);
    expect(names.length).toBe(new Set(names).size);
    const slugs = data.fleet.projects.map((p) => p.slug);
    expect(slugs.length).toBe(new Set(slugs).size);
    const groups = new Set(data.fleet.groups.map((g) => g.key));
    for (const p of data.fleet.projects) {
      expect(groups.has(p.group), `${p.name} is in group ${p.group}`).toBe(true);
      expect(data.routes.some((r) => r.path === `/projects/${p.slug}/`), p.name).toBe(true);
    }
  });

  it('carries no phone number and no spend into what is published', () => {
    expect(JSON.stringify(data.resume)).not.toMatch(/"phone"/);
    expect(JSON.stringify(data.fleet)).not.toMatch(/cost_usd|accounted_usd/);
  });

  it('publishes the résumé as valid JSON Resume', () => {
    const schema = JSON.parse(readFileSync(path.join(here, 'fixtures/jsonresume-v1.0.0.schema.json'), 'utf8'));
    const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);
    const resume = JSON.parse(JSON.stringify(toJsonResume(data.resume, data.site)));
    expect(validate(resume), JSON.stringify(validate.errors, null, 1)).toBe(true);
    expect(resume.basics.name).toBe(data.resume.personalInfo.fullName);
    expect(resume.work.length).toBe(data.resume.experience.length);
    expect(resume.basics).not.toHaveProperty('phone');
  });

  it('writes a page with its own head and its content readable without JavaScript', () => {
    const template = '<!doctype html><html><head><meta charset="utf-8"><title>x</title>\n<meta name="description" content="x">\n<!--site:head-->\n</head><body><div id="root"><!--site:prerender--></div></body></html>';
    const post = data.routes.find((r) => r.path === '/posts/2026/11/02/quest-log-bamr87/');
    const html = page(template, post, data);
    expect(html).toContain('<title>bamr87/bamr87: 44 projects run from one registry | Amr Abdel-Motaleb</title>');
    expect(html).toContain('<link rel="canonical" href="https://bamr87.github.io/posts/2026/11/02/quest-log-bamr87/">');
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain('<div class="prose">');
    expect(html).not.toContain('<!--site:');
    const home = page(template, data.routes.find((r) => r.path === '/'), data);
    expect(home).toContain('"@type":"Person"');
    expect(home).toContain('href="/projects/');
    const stub = data.routes.find((r) => r.noindex);
    expect(page(template, stub, data)).toContain('<meta name="robots" content="noindex">');
  });

  it('writes feeds and a sitemap that leave stubs out', () => {
    const posts = data.docs.filter((d) => d.collection === 'posts' && !d.stub);
    const feed = atom({ site: data.site, title: 'T', feedPath: '/feed.xml', entries: posts.slice(0, 3), updated: posts[0].date });
    expect(feed).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
    expect((feed.match(/<entry>/g) ?? []).length).toBe(3);
    const map = sitemap(data.site, data.routes, () => null);
    const stub = data.docs.find((d) => d.stub && d.collection === 'posts');
    expect(map).toContain('<loc>https://bamr87.github.io/projects/</loc>');
    expect(map).not.toContain(stub.url);
  });
});
