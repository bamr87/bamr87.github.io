# Site generation scripts

> The scripts that build the site and refresh its data: the Node build under `site/`, the fleet and résumé sync, the Python generators for GitHub metadata and the features index, and the validator other repos use for their features metadata.

Every script that writes a committed file is idempotent and has a `--check` mode: a rerun with no input change writes nothing. Where each file comes from is tabled in [docs/DATA.md](../docs/DATA.md).

## `site/` — the build

`npm run build` runs Vite with [`site/vite-plugin.mjs`](site/vite-plugin.mjs), which compiles `_data/` and the Markdown collections into the modules the app imports and, after Vite writes `dist/`, adds a static page per address, redirects, feeds and the sitemap ([docs/DEPLOY.md](../docs/DEPLOY.md), [docs/CONTENT.md](../docs/CONTENT.md)).

| Script | What it does |
| --- | --- |
| `site/lib/content.mjs`, `site/lib/markdown.mjs` | Read the collections named in `_data/site.yml`: front matter, addresses, legacy redirects, and Markdown written in Jekyll's dialect |
| `site/lib/build.mjs` | Joins settings, fleet, résumé, features, demos and content; lists every address |
| `site/lib/outputs.mjs` | Writes the page per address, redirect pages, `feed.xml`, `sitemap.xml`, `robots.txt`, `404.html`, `resume.json` |
| `site/sync-fleet.mjs` | Refreshes `_data/fleet.json`, `_data/resume.json` and `public/theme.css` from the hub's snapshot and bamr87/cv-pro. Needs the network; `--check` exits 1 when a refresh would change a file |
| `site/check-links.mjs` | `npm run check:links`: every internal link in `dist/` resolves |
| `site/report.mjs` | Prints stubs, missing images and unresolved Liquid; `--all` for every notice |
| `site/site.test.mjs` | The build's tests (`npm test`), including the list of addresses that must keep answering (`site/fixtures/legacy-urls.txt`) and the JSON Resume schema |

## `generate_portfolio.py` — GitHub metadata and the README table

Reads the curated registry `_data/projects.yml`, fetches live metadata for each repo from the GitHub API (stars, language, homepage / GitHub Pages URL, topics, license, last commit), and writes two outputs:

- `_data/portfolio.yml` — enriched data and totals. The site build overlays it on the fleet rows (`site/lib/build.mjs` `mergeFleet`).
- the `<!-- AUTO:portfolio:start -->…<!-- AUTO:portfolio:end -->` span in `README.md` — the featured table on the repository's front page.

```bash
python3 scripts/generate_portfolio.py            # regenerate (writes only what changed)
python3 scripts/generate_portfolio.py --check    # CI drift gate: exit 1 if output is stale
python3 scripts/generate_portfolio.py --owner bamr87 --token "$GH_TOKEN"
```

To feature a project or change its blurb, edit `_data/projects.yml` and rerun — do not hand-edit the generated files. A token resolves from `--token`, then `FEATURES_GITHUB_TOKEN`/`GITHUB_TOKEN`/`GH_TOKEN`, then `gh auth token`; public repos work without one but share a low rate limit. Output is timestamp-stable, so a no-op rerun produces no diff. See `.claude/skills/profile-portfolio/SKILL.md` for the full workflow.

The generator **fails closed**: if any GitHub fetch fails (a rate-limited request is retried once, honouring `Retry-After` up to 60 s), it prints `error: N GitHub fetch(es) failed (…); nothing written` and exits 2 without touching either output, so a rate-limited CI run can never replace good links with degraded ones. When the API reports a repo under a different owner or name (a rename or transfer), it prints `warn: <registry URL> moved to <actual URL>`, and the links use the resolved `full_name`; update `_data/projects.yml` to match. The nightly `generate-features-index.yml` passes its own `github.token` explicitly and commits `_data/portfolio.yml` alongside the README.

## `generate_features_index.py` — consolidated features index

This script scans sibling repos in the workspace (local mode) or fetches feature metadata from GitHub (remote mode) and generates `pages/_about/features/index.md` that consolidates features across all repositories.

Supported metadata sources (per repo):

- `features/features.yml` or `features/features.yaml` (preferred)
- `FEATURES.yml` or `FEATURES.yaml`
- `FEATURES.md`, `features.md` (Markdown with YAML frontmatter defining `features:` key)
- `pages/_about/features/index.md` (if repo exposes such a page with features metadata in frontmatter)

Metadata YAML format:

```yaml
features:
  - id: FR-0001
    title: "Auto-generated feature list"
    description: "Short description"
    implemented: true
    link: "/path/to/detail"
    tags: [site, automation]
    date: 2025-11-01
```

Running locally:

```bash
# Install script dependencies (PyYAML, pytest for tests)
python3 -m pip install -r requirements.txt

# Local mode (workspace contains sibling repos):
python3 scripts/generate_features_index.py --mode=local --root=/path/to/repos
```

Running remotely (GitHub API):

```bash
# Requires a token for private repo fetching (or public content is fine):
FEATURES_GITHUB_TOKEN=$GH_TOKEN python3 scripts/generate_features_index.py --mode=remote --owner=bamr87
```

The script writes to `pages/_about/features/index.md` by default — make sure the repository has commit access if you plan to have a scheduled GitHub Action commit updates automatically.

Automation: `.github/workflows/generate-features-index.yml` ("Regenerate site indexes") runs `site/sync-fleet.mjs` and both GitHub-backed generators nightly at 02:00 UTC and on `workflow_dispatch` (the features index in remote mode), with the `FEATURES_GITHUB_TOKEN` secret. It runs `scripts/tests` first (non-blocking), checks that the refreshed data still builds, commits any change with `[skip ci]`, and then deploys. Each repo declares its features in a short `features/features.yml` (this repo's is the example).

If you'd like, the script can be extended to fetch additional context (issues, PRs, changelog, release tags) or render richer tables, badges and links.

Validator: a minimal validator is available at `scripts/validate_features.py`. Repositories can copy `scripts/feature-validator-template.yml` into `.github/workflows/` to run it on pull requests, so their `features` metadata is checked before changes are merged.

## Tests

`python -m pytest -q scripts/tests` from the repo root (the build's own tests are `npm test`). Besides the generator unit tests, `tests/test_site_metadata.py` checks site identity, authors, post file names and that no Jekyll scaffolding has returned, and `tests/test_content_links.py` is an offline guard over `pages/`: hosts verified dead may only be linked through a `web.archive.org` snapshot, the retired `{{ site.github_user }}.netlify.*` mirror is never hyperlinked, no image loads over plain `http://` (mixed content), and the Markdown cheat sheet's Liquid example stays a single raw code block. When a link dies, replace it with a Wayback snapshot if one exists (otherwise unlink it and keep the text), and add the host to `DEAD` there.
