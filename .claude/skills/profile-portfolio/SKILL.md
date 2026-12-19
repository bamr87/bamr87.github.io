---
name: profile-portfolio
description: >-
  Build and maintain the profile/portfolio landing page for the bamr87.github.io
  site — the curated showcase of GitHub repos, sites, and projects (badges,
  descriptions, live links, topics). Use this skill whenever the user wants to
  add, remove, reorder, feature, or refresh a project on their portfolio, profile,
  homepage, or "project dashboard"; when they mention showcasing a repo, updating
  project badges/stars/descriptions, or regenerating the projects list; or after
  shipping a new repo they'd want listed — even if they don't say the word
  "portfolio". Edits flow through _data/projects.yml and the generator script,
  never by hand-editing the rendered pages.
---

# Profile / Portfolio landing page

This site (`bamr87.github.io`) is the user's portfolio. The showcase of their GitHub work is **data-driven**: the hub's registry of every repository, this repo's curation, and live GitHub metadata, joined at build time. Editing rendered output by hand is a dead end. Always change the source and regenerate.

## The pipeline at a glance

```
hub snapshot (bamr87/bamr87)  →  scripts/site/sync-fleet.mjs      →  _data/fleet.json            (every repo: group, health, CI, activity)
_data/projects.yml            →  scripts/generate_portfolio.py    →  _data/portfolio.yml         (stars, topics, language, last push)
(curation: featured, blurbs)                                      →  README.md AUTO:portfolio    (featured table on the repo's front page)
all three                     →  npm run build (mergeFleet)       →  /, /projects/, /projects/<name>/
```

The home page (`app/pages/Home.tsx`) leads with the entries marked `featured: true`; `/projects/` (`app/pages/Projects.tsx`) shows every repository the hub lists, grouped by the hub's portfolio groups. A repository appears on the site because the hub's registry lists it, not because this file does: this file decides what is featured, how a card is worded, and what is hidden. To add a repository to the fleet itself, edit the hub's `_data/projects.yml` in bamr87/bamr87.

This is the sibling of `scripts/generate_features_index.py` (which aggregates *feature* metadata across repos). Same philosophy: a registry + the GitHub API + deterministic, committable output.

## The registry: `_data/projects.yml`

This is the **single source of truth**. Display order follows file order. Schema:

```yaml
owner: bamr87            # GitHub owner the repos belong to
exclude:                 # repos that must never appear (clones, scratch, WIP)
  - some-clone
projects:
  - repo: it-journey     # required — the repo name under `owner`
    featured: true       # optional — lead with it on the home page and in the README table
    category: "Apps & AI" # optional — a label for the README generator (the site groups by the hub's groups)
    blurb: "..."         # optional — the card's one-liner
    live_url: false      # optional — override the auto Live link: false/none suppresses, a URL string repoints
```

Only `repo` is required. Everything else (stars, language, homepage/Pages URL, topics, license, last commit) is fetched live from GitHub at generation time, and health, CI and commit counts come from the hub, so the registry stays small and the page stays current without manual edits.

## Common tasks

**Add or feature a project** — append (or move) an entry in `_data/projects.yml`, set `featured:`/`category:`/`blurb:` as desired, then regenerate. Put featured projects where you want them; registry order drives the README table.

**Hide a project from the site** — add it to `exclude:`. Deleting its entry only removes the curation; the hub still lists it.

**Refresh health and activity** — `node scripts/site/sync-fleet.mjs` (the browser also refreshes them from the hub on load).

**Repoint or hide a Live link** — set `live_url:` on the entry: a URL string replaces the auto-derived homepage/GitHub Pages link; `false`/`none` suppresses the Live link entirely (e.g. a dead custom domain). Key absent = auto-derive. Then regenerate.

**Refresh metadata** (stars/descriptions/links changed upstream) — just rerun the generator; no registry edit needed.

**Regenerate:**
```bash
python3 scripts/generate_portfolio.py          # writes only what actually changed
python3 scripts/generate_portfolio.py --check  # CI drift gate: exit 1 if output is stale
```

The generator resolves a GitHub token from `--token`, then `FEATURES_GITHUB_TOKEN`/ `GITHUB_TOKEN`/`GH_TOKEN`, then `gh auth token`. Public repos work without a token but share a low unauthenticated rate limit, so a token is preferred. Output is deterministic and timestamp-stable — a rerun with no upstream changes writes nothing, which keeps diffs and CI clean.

## Conventions to preserve

- **Don't hand-edit** `_data/portfolio.yml`, `_data/fleet.json`, or the `<!-- AUTO:portfolio:start -->…<!-- AUTO:portfolio:end -->` span in `README.md`. Change `_data/projects.yml` (or the hub's registry) and regenerate.
- A repo that fails to fetch (network off, renamed, private) renders from registry data alone and logs a warning — fix the `repo:` name if you see a 404 warning.
- After regenerating, review the diff, then commit registry + generated files together so the source and output never drift apart.
- If you add a fully new automation (e.g. a nightly refresh), mirror the existing `.github/workflows/generate-features-index.yml` workflow and commit with `[skip ci]`.

## Why this design

The user wants the site to be the definitive, low-maintenance showcase of their work. A hand-maintained project list rots — stars go stale, links break, new repos never get added. By curating *intent* (which repos, in what order, how described) in a tiny YAML file and pulling *facts* (stars, language, live URL) from GitHub on every build, the page stays accurate with near-zero upkeep, and the home page, the projects pages and the README table can never disagree because they are built from the same files.
