# Data: where every number and fact comes from

> The sources of record behind the site, the files they are copied into, how the copies are refreshed, and how the browser refreshes them again.

The rule (constitution § 2): fleet and résumé facts are read from their source of record, never typed into a page.

## Sources and copies

| What | Source of record | Copy in this repo | Refreshed by |
| --- | --- | --- | --- |
| Projects, groups, health, CI, commits, open work, deep-dive scores | The hub's published snapshot: `https://bamr87.github.io/bamr87/snapshot/` (`fleet/featured`, `data/projects`, `data/deep_dive`) and `_data/portfolio.yml` in bamr87/bamr87 | `_data/fleet.json` | `scripts/site/sync-fleet.mjs` |
| Workflow runs and agent activity per day | The same snapshot (`data/actions_usage`, `data/ai_usage`); runs, hours and turns only | `_data/fleet.json` | `scripts/site/sync-fleet.mjs` |
| Roadmap | The same snapshot (`data/roadmap`) | `_data/fleet.json` | `scripts/site/sync-fleet.mjs` |
| Résumé, skills, education, engagements | `cv/data/cv.json` in bamr87/cv-pro | `_data/resume.json` (phone number removed) | `scripts/site/sync-fleet.mjs` |
| Colours | `tools/fleetcore/theme.py` in the hub, published as `/bamr87/theme.css` | `public/theme.css`, byte-identical | `scripts/site/sync-fleet.mjs` |
| Stars, topics, language, last push for curated repos | The GitHub API | `_data/portfolio.yml` | `scripts/generate_portfolio.py` |
| Featured picks, blurbs, exclusions | This repo | `_data/projects.yml` (hand-edited) | — |
| Which group a repo the hub has not placed belongs to | This repo | `_data/site.yml` `project_groups:` (hand-edited) | — |
| This site's features | This repo | `features/features.yml` (hand-edited) | — |
| Demos | This repo | `_data/demos.yml` (hand-edited) | — |

`_data/fleet.json`, `_data/resume.json`, `_data/portfolio.yml` and `public/theme.css` are generated: edit the source, rerun the script, never the file.

## Build time

`scripts/site/lib/build.mjs` `gather()` joins the copies: each hub row is overlaid with this repo's curation and GitHub metadata, and the result reaches the app as `virtual:site/fleet`, `virtual:site/roadmap`, `virtual:site/resume`, `virtual:site/content`, `virtual:site/features`, `virtual:site/demos` and `virtual:site/meta`. The build reads files only (NFR3).

`/resume.json` is written from `_data/resume.json` in the [JSON Resume](https://jsonresume.org/schema) format. `scripts/site/site.test.mjs` validates it against the schema in `scripts/site/fixtures/`.

## In the browser

`app/data/live.ts` asks the hub's `snapshot/manifest.json` whether its snapshot is newer than the baked one. If it is, the page fetches `snapshot/fleet/featured.json` and overlays health, CI, commits, issues, pull requests and stars on the baked rows. The hub is at the same origin as this site in production, so the page's Content-Security-Policy allows it without naming another host. On any other host (a preview) the page keeps the baked copy. The footer says which the visitor is seeing.

A repo the hub's daily review does not grade (the hub itself) carries `tracked: false`: its health and commit counts are unknown, and pages say nothing rather than zero.

## What is not copied

Spend. The hub reports what the agents cost, as an estimate with stated caveats, and redacts it from its own screenshots. This site shows runs, hours, turns, commits and pull requests.

## Refresh

```bash
node scripts/site/sync-fleet.mjs            # fleet, résumé and palette
node scripts/site/sync-fleet.mjs --check    # exit 1 if a refresh would change a file
python3 scripts/generate_portfolio.py       # GitHub metadata and the README table (needs a token)
```

The nightly workflow "Regenerate site indexes" runs both, commits what changed with `[skip ci]`, and then deploys.
