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

### Recording this site's tour

The tour's script is `verify/tour/`: nine scenes with captions, one per section. With a preview running (`npm run build && npm run preview`):

```bash
node <bamr87/bamr87>/templates/verify/runner.mjs --config verify/tour/verify.yml --demo
```

That needs kit 0.4.0, `ffmpeg` with libx264 and Chromium. It writes `portfolio-tour.mp4` (about 110 seconds, 1080p), its captions as `.srt` and a `timeline.json` to `~/.cache/verify-demo/bamr87.github.io/`. Copy the video, and a poster frame as `portfolio-tour.jpg`, into `public/media/` and build: `/demos/` then shows it under "Guided tours".

Status on 2026-12-17: the tour was recorded once with the kit taken from the hub branch `feat/console-demo-harness` (10 of 10 scenes passed) to prove the script. The kit's demo mode is not yet released, this repository still carries kit 0.3.0, and no tour is published.

### Decision: CI records the tour

Decided by the maintainer on 2026-12-18: the tour is recorded by CI on each deploy and is never committed. Until the kit's demo mode is released and reaches this repository, `/demos/` shows no tour, and feature PROFILE-019 stays `partial`.

When kit 0.4.0 arrives through the hub's fan-out:

1. Fold the scenes in `verify/tour/scenarios/` into `verify/scenarios/` as `demo:` blocks, move the `demo:` settings from `verify/tour/verify.yml` into `verify/verify.yml`, and delete `verify/tour/`.
2. In `.github/workflows/deploy-pages.yml`, after the first `npm run build`, start the preview, run `node verify/runner.mjs --demo`, and copy `portfolio-tour.mp4` and a poster frame (`portfolio-tour.jpg`) into `public/media/`. The step needs Chromium and `ffmpeg` with libx264.
3. Run `npm run build` again, so the build sees the recording and lists it, then publish.
4. Once a deploy has published the tour, mark PROFILE-019 `shipped` in `features/features.yml`.

If the recording step fails, the deploy should still publish the site without a tour: the page hides the section when the file is absent.

For a local preview, a recording can still be dropped into `public/media/` by hand. `.gitignore` keeps it out of git.
