# ADR 0002 — Rebuild the site as a React portfolio on the Harness Console's stack

- **Status**: proposed
- **Date**: 2026-12-17
- **Deciders**: proposed by an agent at the maintainer's request (2026-12-17: replace the whole frontend framework to align with the monorepo's, and make this repository the marketing and showcase site for the fleet); the maintainer accepts it by merging the pull request
- **Related**: constitution § 1 and [amendment 0003](../amendments/0003-portfolio-on-the-console-stack.md); PRD FR6 to FR12; bamr87/bamr87 `docs/FRONTEND-PLATFORM.md`, `docs/CONSOLE-PAGES.md` and its ADR 0011 (one framework, many instances)

## Context

The site was a Jekyll 3.10 site on the remote `bamr87/zer0-mistakes` theme, built by GitHub Pages' own pipeline from `main`. Measured on 2026-12-17:

- **Two frameworks for one product.** The hub (bamr87/bamr87) retired its own Jekyll pages for the Harness Console: React, Mantine and Vite, built static with a JSON snapshot and published at `/bamr87/` on the same origin as this site. A visitor who moved from this site to the console changed design systems, navigation and colour. The fleet's frontend standard asks for shared layers, and this site shared none it could change: every layout and style lived in another repository.
- **The showcase could not show progress.** The homepage dashboard read `_data/portfolio.yml`: twelve curated repositories with stars and a language. The hub already published health, CI, thirty-day commits, open work, the roadmap and agent activity for all forty-three, as JSON, one path away. Liquid could not read it at build time and the theme offered no chart or interactive component.
- **Résumé facts lived in four places and disagreed.** `README.md`, `index.html`, `_config.yml` and `pages/_about/` gave three job titles, four counts of years of experience and three contact addresses. The CV's source of record, `bamr87/cv-pro`, was not one of the four and listed a current role none of them had.
- **Content carried the theme's dialect.** About thirty files used Liquid or kramdown attribute lists, four pages were Liquid templates with no prose, and 83 images referenced by content did not exist. `draft: true` unpublished nothing, so eleven empty or one-line posts were live.
- **The gates tested Jekyll, not the site.** CI was `jekyll build`. The link check, the site-quality scan and three of five user scenarios depended on the theme's markup.

## Decision

1. **The site is a React and Mantine application built static with Vite**, the stack of the Harness Console (`tools/console/web` in the hub): TypeScript, React Router, CSS modules through Mantine's PostCSS preset, Vitest beside each module, dependencies always latest with no lockfile. The source is `app/`; `index.html` at the root is Vite's entry.
2. **It draws with the hub's palette.** `public/theme.css` is the bashOS palette the hub generates (`tools/fleetcore/theme.py`), vendored byte-identical and refreshed by `scripts/site/sync-fleet.mjs`. `app/theme.ts` points Mantine's variables at its roles, as the console does. Components are written against `--fleet-*` aliases (`app/styles.css`), so a published `@bamr87/fleet-tokens` release replaces one block.
3. **Fleet facts are read, never retyped.** `scripts/site/sync-fleet.mjs` copies a trimmed, deterministic slice of the hub's published snapshot into `_data/fleet.json` and the CV from `bamr87/cv-pro` into `_data/resume.json` (the phone number is removed). The build needs no network. In the browser, `app/data/live.ts` asks the hub's snapshot (same origin) whether it is newer and overlays the changing numbers; if the hub cannot be reached the page keeps the baked copy and says so. Spend figures are not copied: the hub reports them with their caveats.
4. **Content stays Markdown in `pages/`, and every address keeps answering.** `scripts/site/` compiles the collections at build time (`lib/content.mjs`, `lib/markdown.mjs`), reading the Jekyll dialect the files already use. Posts keep `/posts/YYYY/MM/DD/slug/`. Notes and notebooks get one-segment addresses, and the build writes a redirect from each address Jekyll used. `scripts/site/fixtures/legacy-urls.txt` is the live sitemap of 2026-12-17, and a test fails if any of its 140 addresses stops answering.
5. **Every address is a real file.** After Vite writes `dist/`, `lib/outputs.mjs` writes an `index.html` per address with its own title, description, canonical link and link card, and with the page's content as plain HTML inside `#root`, so a deep link returns 200 and a reader without JavaScript still gets the page. It also writes `404.html`, `sitemap.xml`, `feed.xml`, `feed/quest-log.xml`, `robots.txt` and `resume.json`.
6. **A workflow deploys it.** `.github/workflows/deploy-pages.yml` builds on every push to `main` and after the nightly data refresh, and publishes `dist/` with `actions/deploy-pages`. The repository's Pages source must be set to **GitHub Actions**; that setting is the maintainer's (constitution § 4).
7. **Settings move to `_data/site.yml`.** `_config.yml`, the `Gemfile`, `_includes/` and the theme's navigation and UI-string data are removed.
8. **Charts are drawn by hand in SVG**, on colours validated for colour-vision deficiency against both surfaces ([DATAVIZ.md](../DATAVIZ.md)). No chart library is loaded.

## Consequences

**Positive**

- One design language across the showcase and the console, and one place (the hub) to change a colour.
- The portfolio shows all forty-three repositories with live health and activity, the roadmap, the career timeline and demos, and it is never older than the hub's last build.
- Résumé facts have one source. The planned JSON Resume (PROFILE-012), the custom 404 (PROFILE-011) and the Quest Log feed with series navigation (PROFILE-013) ship with the rebuild.
- CI tests the site itself: types, unit tests, the build, internal links on the built output, and user scenarios against it.
- A stub is served but unlisted, so thin pages stop appearing in lists, feeds and the sitemap without any link breaking.

**Negative**

- The site depends on JavaScript for everything beyond reading: the pre-rendered HTML carries content and links, not the charts or filters.
- The first load is larger than a Jekyll page (see `NFR2` for the budget and the measured size).
- Deploying needs a repository setting changed once, by the maintainer, **before** the pull request merges. With the old setting, GitHub's built-in pipeline would publish the repository's files as they are, and the site would be blank until the setting is changed.
- The hub's registry still describes this site as `jekyll-zer0`; its `frontend:` block, `stack` and devenv start command need a pull request there.
- zer0-CMS reads `zer0.json`, whose `platform` still names Jekyll. Its content folders are unchanged, but its doctor should be run against this checkout.
- Math and Mermaid in old content are shown as source, not rendered.
- `tools/` scripts that assumed Liquid (`unwrap-prose.py`) keep working, because the content files did not change format.

## Alternatives considered

- **Keep Jekyll and add JavaScript islands to the theme.** Rejected: the theme is another repository, the two design systems would remain, and the islands would need a build step anyway.
- **Build this site as a `CONSOLE_SITE` instance of the hub's console** (hub ADR 0011, `docs/CONSOLE-PAGES.md` "Site builds"). The closest fit, and the direction to converge on. Not chosen now because a site build is the console with a different identity: an operator's control plane, with dense tables and a sidebar of fifty routes. A marketing site needs a different information architecture, and the console's shell is not yet extracted as `@bamr87/fleet-shell` (hub roadmap FF-0032). This ADR adopts the console's stack, palette and snapshot contract, so moving onto the shared shell later is a swap of `app/components/Shell.tsx`, not a rewrite.
- **Next.js or Astro with static export.** Rejected: a third stack in the fleet's sanctioned list for one site, and neither is what the console uses.
- **Render Markdown in the browser, as the console does.** Rejected for this site: compiling at build time keeps `marked` and `highlight.js` out of the bundle and lets the build write real HTML into each page.
- **Commit the built site and keep the built-in Pages pipeline.** Rejected: generated output in git is against the fleet's repository standard, and it would hide build failures.

## Supersedes / Superseded by

- Supersedes: none (the Jekyll stack predates ADRs here)
- Superseded by: none
