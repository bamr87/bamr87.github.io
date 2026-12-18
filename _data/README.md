# _data

> The site's data files: settings, the curated project registry, the fleet and résumé copies synced from their sources of record, and the demos list.

Where each generated file comes from, and how the browser refreshes it again, is in [docs/DATA.md](../docs/DATA.md).

| File | What it is | How to change it |
| --- | --- | --- |
| `site.yml` | Site settings: identity, links, collections and how addresses are formed, redirects, taxonomy aliases | Edit |
| `projects.yml` | Curation: which repositories are featured, their one-line blurbs, and which never appear | Edit it, then run `python3 scripts/generate_portfolio.py` |
| `portfolio.yml` | GitHub metadata (stars, topics, language, last push) for the curated repositories | Never by hand: `scripts/generate_portfolio.py` writes it |
| `fleet.json` | Every repository in the hub's registry with its group, health, CI and activity, plus daily automation counts and the roadmap | Never by hand: `node scripts/site/sync-fleet.mjs` writes it |
| `resume.json` | The CV from bamr87/cv-pro, without the phone number | Never by hand: `node scripts/site/sync-fleet.mjs` writes it; correct a fact in cv-pro |
| `demos.yml` | What `/demos/` shows: tours, diagrams and live apps | Edit |
| `authors.yml` | Authors, keyed by the `author:` value in front matter | Edit |
