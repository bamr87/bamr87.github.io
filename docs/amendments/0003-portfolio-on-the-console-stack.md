<!-- kit: governance v0.1.0 -->
# 0003 — The portfolio on the console's stack

- **Status:** proposed
- **Date:** 2026-12-17
- **Proposed by:** Claude Code (agent), at the maintainer's request
- **Ratified by:**
- **Affects:** constitution §1 (mission 2 and mission 3), §2, §7; PRD §1 to §5 (FR1 retired; FR6 to FR12, NFR2 and NFR3 added); PROFILE-001 to PROFILE-023
- **Supersedes:** none (it amends the §1 text proposed by [0002](0002-mission-statement.md), which this record does not ratify)
- **Related:** [ADR 0002](../adr/0002-react-portfolio-on-the-console-stack.md)

## Context

Mission 2 named the implementation: "The path is a Jekyll site on GitHub Pages". The maintainer asked for the frontend framework to be replaced with the monorepo's, and for this repository to become the fleet's marketing and showcase site: interactive graphics that reflect each repository's progress, and central access to documentation, content, graphs and statistics. [ADR 0002](../adr/0002-react-portfolio-on-the-console-stack.md) records that decision. With it, three sentences of the constitution are no longer true: the one that names Jekyll, the invariant that lists Jekyll's build folders, and the quality gates that name a generator this change removes.

A mission should say what the site is for, not which generator builds it, so this amendment removes the framework from §1 and leaves it to the ADR.

## Amendment

**§1, mission 2.** Replace it with:

> 2. **Keep a clear, current public profile, résumé and project portfolio that anyone can read.** The site is a static build on GitHub Pages from a public repository, so the work and how it is presented stay inspectable. Résumé facts come from one source of record and are published both as a page and as data. The README remains a profile page.

**§1, mission 3.** Replace it with:

> 3. **Put that record in every visitor's and collaborator's hands.** Serve the profile, every project with its live state, the skills behind them, the history, the roadmap, demos, and the posts, docs and notes collections — an open home for this practitioner's public work.

**§2, first invariant.** Replace it with:

> - Do not commit build output or dependencies: `dist/`, `node_modules/`, a lockfile of any ecosystem, or recorded demo videos (see `.gitignore`). _(AGENTS.md)_

**§2, add:**

> - An address the site has published keeps answering: a page that moves leaves a redirect, and `scripts/site/fixtures/legacy-urls.txt` is never shortened. _(ADR 0002)_
> - Fleet and résumé facts are read from their source of record (`_data/fleet.json`, `_data/resume.json`), never retyped into a page. _(ADR 0002)_

**§7.** Replace the first three gates with:

> - `npm run lint`, `npm test` and `npm run build` _(AGENTS.md)_
> - `python -m pytest -q scripts/tests` _(AGENTS.md)_
> - `npm run check:links` on the built site _(AGENTS.md)_
> - `scripts/validate_features.py` _(AGENTS.md)_

## Consequences

- An agent no longer runs `bundle exec jekyll build`; the gates are the ones above, and CI runs them through the same shared workflow as before.
- The PRD retires FR1 (ids are never reused) and adds FR6 to FR12, NFR2 and NFR3. The feature catalog gains PROFILE-014 to PROFILE-023, marks PROFILE-007 deprecated, and marks PROFILE-011, PROFILE-012 and PROFILE-013 shipped.
- AGENTS.md is rewritten for the new stack. Its standard deviations UPS-DOC-08 and UPS-DOC-10 are withdrawn: the README is no longer the full CV.
- Deploying needs the repository's Pages source set to GitHub Actions. That is a repository setting, so it is the maintainer's to change (§4), before this record's pull request is merged.
- Amendment 0002 is still `proposed`. Merging this record ratifies only the changes above; 0002's status is the maintainer's to settle.
