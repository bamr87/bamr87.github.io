---
title: Contributing
description: "How to report a problem with this site, suggest a change or send a pull request."
author: bamr87
permalink: /about/contributing/
date: 2024-05-20T17:42:21.099Z
lastmod: 2026-12-17T00:00:00.000Z
---

This site is open source, and corrections are welcome.

## Report a problem or suggest a change

Every page has an **Improve this page** button in the bottom corner. It opens a pre-filled issue on GitHub that names the page you were on. Nothing is sent until you submit it there.

You can also open an issue directly in [bamr87/bamr87.github.io](https://github.com/bamr87/bamr87.github.io/issues). GitHub Issues is the backlog of record.

## Send a pull request

1. Fork the repository and create a branch named `fix/…`, `feature/…` or `docs/…`.
2. Run the site locally with `npm install` and `npm run dev`.
3. Before you push, run `npm run lint`, `npm test` and `npm run build`. Markdown uses one paragraph per line; `python3 tools/unwrap-prose.py --check` checks it.
4. Use a Conventional Commit title, for example `fix(writing): correct the date on the Sonic Pi post`.

A change to what a visitor sees also updates the feature catalog in `features/features.yml`. The full working agreement, for people and for AI agents, is in [AGENTS.md](https://github.com/bamr87/bamr87.github.io/blob/main/AGENTS.md), and the rules above it are in [the constitution](/docs/constitution/).

## Where content lives

Posts are Markdown files under `pages/_posts/`, named `YYYY-MM-DD-title.md`. Project facts are not edited here: they come from the fleet's registry in [bamr87/bamr87](https://github.com/bamr87/bamr87), and the résumé comes from [bamr87/cv-pro](https://github.com/bamr87/cv-pro). To correct one of those, open the issue in that repository.
