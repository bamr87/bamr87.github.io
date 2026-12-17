# Demos: what the page shows and how a tour is recorded

> The three kinds of demo on `/demos/`, where each comes from, and how a narrated tour video is produced and published without committing it.

`/demos/` is driven by [`_data/demos.yml`](../_data/demos.yml).

## Diagrams

The hub compiles six typed, validated architecture diagrams into self-contained interactive HTML and publishes them at `https://bamr87.github.io/bamr87/diagrams/`. That is this site's own origin, so the page frames them directly. Each frame is sandboxed without `allow-same-origin`: a diagram runs its own script and gets no access to this site's storage. A diagram loads only when a visitor presses play.

## Live apps

Links to the fleet's deployed applications, each with its current health from the fleet data. An entry is shown only while its project is in the fleet.

## Tours

A tour is a narrated, captioned video of an app being used. The hub's verify kit records one from the same scenarios that test the app (`node verify/runner.mjs --start --demo`, kit 0.4.0), so a tour cannot show something the tests do not check.

Recordings are never committed. The page lists a tour only while its file exists under `public/media/` when the site is built:

| Tour | File | How it is made |
| --- | --- | --- |
| This site | `public/media/portfolio-tour.mp4` | The verify kit's demo mode, over `verify/scenarios/` |
| The Harness Console | `public/media/harness-console-tour.mp4` | In bamr87/bamr87: `tools/dash verify console --demo` |

Status on 2026-12-17: the kit's demo mode is on the hub branch `feat/console-demo-harness` and is not yet released, so this repository still carries kit 0.1.0 and no tour is published. When the kit reaches this repo through the hub's fan-out, add a step to `.github/workflows/deploy-pages.yml` that records the tour into `public/media/` before `npm run build`. Until then a recording can be dropped into `public/media/` by hand for a build; `.gitignore` keeps it out of git.
