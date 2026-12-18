# Build and deploy

> How the site is built, what the build writes, how it reaches GitHub Pages, and the one repository setting the deploy depends on.

## Build

```bash
npm install          # always-latest, no lockfile (fleet dependency policy)
npm run dev          # http://localhost:5173, content and data compiled on the fly
npm run build        # type-check, then dist/
npm run preview      # serves dist/ on http://127.0.0.1:4002
```

`npm run build` runs TypeScript, then Vite, then `scripts/site/lib/outputs.mjs`:

| In `dist/` | What |
| --- | --- |
| `index.html`, `build/` | The app. Bundles go to `build/` because `assets/` is the site's image folder. |
| `<address>/index.html` | One per address: its own title, description, canonical link and link card, and its content as plain HTML inside `#root`. |
| A redirect page | For every address that moved (`<meta http-equiv="refresh">`, no script). |
| `data/content/**.json` | Each document's body, fetched when it is opened. |
| `feed.xml`, `feed/quest-log.xml`, `sitemap.xml`, `robots.txt`, `404.html`, `resume.json` | |
| `assets/`, `beit-shawarma/` | Copied as they are. |
| `.nojekyll` | So Pages serves every file. |

The built page carries its Content-Security-Policy as a `<meta>` (Pages cannot send headers): scripts from this origin and Google's tag only, connections to this origin, same-origin frames.

## Deploy

`.github/workflows/deploy-pages.yml` runs on every push to `main`, on demand, and when the nightly data refresh calls it. It installs, builds, checks internal links on `dist/` and publishes with `actions/deploy-pages`.

**The repository's Pages source must be "GitHub Actions"** (Settings → Pages → Build and deployment → Source). With the old setting, "Deploy from a branch", GitHub builds the repository's files as they are and the site is blank. Change the setting before merging the pull request that introduces this workflow; while the setting is "GitHub Actions" and no workflow has run, the previous deployment stays up.

## Checks

| Check | Command | In CI |
| --- | --- | --- |
| Types | `npm run lint` | `ci.yml` |
| Unit tests | `npm test` | `ci.yml` |
| Build | `npm run build` | `ci.yml`, `deploy-pages.yml` |
| Generator tests | `python -m pytest -q scripts/tests` | `ci.yml` |
| Internal links | `npm run check:links` | `link-check.yml`, `deploy-pages.yml` |
| User scenarios | `node verify/runner.mjs` | `verify.yml` |
| Markdown, one paragraph per line | `python3 tools/unwrap-prose.py --check` | `markdown-oneline.yml` |
