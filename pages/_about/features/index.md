---
layout: default
title: "Features Index (Consolidated)"
description: "Automatically generated index of features across the bamr87 repositories."
permalink: /about/features/
sidebar:
  nav: about
date: 2024-12-08T14:08:06-07:00
lastmod: 2026-12-13T02:15:02Z
---


# Consolidated Features Index

This page is a consolidated list of site features, project-level feature entries and backlog items across repositories owned in the `bamr87` organization. The list is generated automatically by the site-level generator script (`/scripts/generate_features_index.py`).

## How features are discovered

1. Each repository should include a short feature metadata file at one of these locations:
   - `features/features.yml` (preferred)
   - `FEATURES.yml`
   - `FEATURES.md` / `features.md` (Markdown with YAML front matter that includes a `features:` list)
   - `pages/_about/features/index.md` (if the repo exposes such a page with YAML frontmatter)
2. The generator supports both local and remote modes (GitHub API). See `/scripts/README.md` for details.

## The per-repo metadata standard

Minimal example (YAML):

```yaml
features:
  - id: FR-0001
    title: "Human-friendly feature name"
    description: "Short description"
    implemented: true
    link: "/pages/xxx/"
    tags: [site, jekyll]
    date: 2025-11-11
```

## Automation & validation

The site runbook contains a validator `scripts/validate_features.py` and a workflow template `scripts/feature-validator-template.yml` that repository maintainers can adopt to ensure PRs validate the `features` metadata before merge.

---

## Current Features


| Title | Repo | Tags | Link |
| --- | --- | --- | --- |
| Reusable workflows: release-please.yml, publish.yml | .github |  | /.github/.github/workflows/release-please.yml |
| Composite actions under .github/actions/ | .github |  | /.github/.github/actions |
| Starter workflow workflow-templates/release.yml | .github |  | /.github/workflow-templates/release.yml |
| Issue/PR templates | .github |  | /.github/.github/ISSUE_TEMPLATE |
| Constitution missions | .github |  | /.github/docs/constitution.md |
| Profile & résumé page | bamr87.github.io |  | /bamr87.github.io/README.md |
| Featured projects table and portfolio pages under pages/ | bamr87.github.io |  | /bamr87.github.io/pages |
| Dockerfile for local preview | bamr87.github.io |  | /bamr87.github.io/Dockerfile |
| Scripts/tools for site maintenance | bamr87.github.io |  | /bamr87.github.io/scripts |
| The Quest Log series page | bamr87.github.io |  | /bamr87.github.io/pages/quest-log.md |
| Improve-this-page feedback widget | bamr87.github.io |  | /bamr87.github.io/_config.yml |
| Paginated post index | bamr87.github.io |  | /bamr87.github.io/pages/index.html |
| Posts timeline and views | bamr87.github.io |  | /bamr87.github.io/pages/_posts/2000-01-01-index.md |
| Beit Shawarma site preview | bamr87.github.io |  | /bamr87.github.io/beit-shawarma/index.html |
| Web app (bamr87.github.io/bashcrawl) | bashcrawl |  | /bashcrawl/web/index.html |
| Classic terminal dungeon | bashcrawl |  | /bashcrawl/entrance |
| XP/score persistence across modes | bashcrawl |  |  |
| Content data | bashcrawl |  | /bashcrawl/src/help/data/rooms.yaml |
| Learn courses | bashcrawl |  | /bashcrawl/courses |
| Course labs | bashcrawl |  | /bashcrawl/bin/bashcrawl |
| Skills map | bashcrawl |  | /bashcrawl/termforge/core/mastery.js |
| Spaced-repetition review | bashcrawl |  | /bashcrawl/termforge/core/mastery.js |
| Offline command explainer | bashcrawl |  | /bashcrawl/termforge/core/explain.js |
| Story mode quests and hidden rooms | bashcrawl |  | /bashcrawl/entrance |
| Hints and fog-of-war map | bashcrawl |  | /bashcrawl/web/assets/js/runtime.js |
| Practice Arcade mini-games | bashcrawl |  | /bashcrawl/web/assets/js/arcade.js |
| Vim Catacombs | bashcrawl |  | /bashcrawl/web/src/arcade/VimStage.tsx |
| Reference cheatsheets | bashcrawl |  | /bashcrawl/web/src/screens/ReferenceScreen.tsx |
| Web trainer UI: hero, HUD and one shared prompt | bashcrawl |  | /bashcrawl/web/src/app/App.tsx |
| Training Arena and speed run | bashcrawl |  | /bashcrawl/web/assets/js/plugins/arena.js |
| Progression: ranks, achievements, daily challenge, bestiary | bashcrawl |  | /bashcrawl/web/assets/js/plugins |
| Save and load | bashcrawl |  | /bashcrawl/web/assets/js/storage.js |
| Launcher bin/bashcrawl | bashcrawl |  | /bashcrawl/bin/bashcrawl |
| TermForge terminal framework and TTY HUD | bashcrawl |  | /bashcrawl/termforge |
| Telnet server and shared hub | bashcrawl |  | /bashcrawl/termforge/node/host-telnet.js |
| Context help | bashcrawl |  | /bashcrawl/help.sh |
| Dungeon reset | bashcrawl |  | /bashcrawl/lib/reset.sh |
| AI playtest harness | bashcrawl |  | /bashcrawl/src/playtest |
| Effects layer and chiptune SFX | bashcrawl |  | /bashcrawl/web/src/fx |
| Feedback widget | bashcrawl |  | /bashcrawl/web/src/chrome/Feedback.tsx |
| Home page with a sandbox terminal | bashcrawl |  | /bashcrawl/web/src/screens/LandingScreen.tsx |
| Usage analytics behind explicit consent | bashcrawl |  | /bashcrawl/web/src/analytics |
| Production hosting on Azure Static Web Apps | bashcrawl |  | /bashcrawl/.github/workflows/azure-swa.yml |
| CV data management | cv-pro |  | /cv-pro/app/src/components/cv |
| LaTeX template system | cv-pro |  | /cv-pro/app/src/lib/latex-templates.ts |
| AI CV parser | cv-pro |  | /cv-pro/app/src/components/cv/AIParser.tsx |
| Multi-format export | cv-pro |  | /cv-pro/app/src/components/cv/ExportSection.tsx |
| Page feedback widget | cv-pro |  | /cv-pro/app/index.html |
| Constitution missions | cv-pro |  | /cv-pro/docs/constitution.md |
| Apps: accounts, coa, company, core, journal, invoices,… | djangoerp |  | /djangoerp/djangoerp/urls.py |
| Multi-warehouse stock ledger with moving-average costing | djangoerp |  | /djangoerp/inventory/models.py |
| BOMs, work orders and an MRP planning engine | djangoerp |  | /djangoerp/mrp/engine.py |
| Async financial reports via Celery | djangoerp |  | /djangoerp/djangoerp/celery.py |
| Swagger/ReDoc API docs | djangoerp |  | /djangoerp/djangoerp/urls.py |
| Docker / docker-compose with PostgreSQL | djangoerp |  | /djangoerp/docker-compose.yml |
| Reversing entries for posted journal entries | djangoerp |  | /djangoerp/journal/services.py |
| Constitution missions | djangoerp |  | /djangoerp/docs/constitution.md |
| Landing page with setup steps, API map and feedback widget | djangoerp |  | / |
| Agent simulation sandbox | djangoerp |  | /djangoerp/simulation/engine.py |
| Claude-driven agents with bounded decisions | djangoerp |  | /djangoerp/simulation/brains.py |
| Simulation console | djangoerp |  | /console/ |
| What-if experiments | djangoerp |  | /djangoerp/simulation/experiments.py |
| Labor and overhead absorption in work-order completion | djangoerp |  | /djangoerp/manufacturing/services.py |
| Workspace app shell | djangoerp |  | /app/ |
| Document flow, accounting and stock impact | djangoerp |  | /djangoerp/workspace/services.py |
| Global search, work queues and statements in the shell | djangoerp |  | /app/finance/statements/ |
| Python package with an EDGAR User-Agent config and tests | edgar-pipeline | phase-1 | /edgar-pipeline/pyproject.toml |
| Standard CI gate | edgar-pipeline | ci | /edgar-pipeline/.github/workflows/ci.yml |
| Constitution missions | edgar-pipeline |  | /edgar-pipeline/docs/constitution.md |
| Terraform root module validates and plans with no cloud credentials | fleet-infra | phase-1 | /fleet-infra/main.tf |
| A base Helm chart lints cleanly and renders a namespace + deployment | fleet-infra | phase-1 | /fleet-infra/charts/fleet-base |
| Standard CI gate | fleet-infra | ci | /fleet-infra/.github/workflows/ci.yml |
| Missions in constitution §1 | fleet-infra |  |  |
| Ephemeral k3d smoke install of every chart in CI | fleet-infra | phase-2, deep-dive | /fleet-infra/.github/workflows/smoke.yml |
| Shared Kotlin module with a fleet status model and JVM unit tests | fleet-mobile | phase-1 | /fleet-mobile/settings.gradle.kts |
| Gradle build of the shared module in CI | fleet-mobile | phase-1 | /fleet-mobile/.github/workflows/ci.yml |
| Standard CI gate | fleet-mobile | ci | /fleet-mobile/.github/workflows/ci.yml |
| Missions in constitution §1 | fleet-mobile | governance | /fleet-mobile/docs/constitution.md |
| docker compose stack (otel-collector, prometheus, grafana) | fleet-observe | phase-1 | /fleet-observe/compose.yml |
| Standard CI gate | fleet-observe | ci | /fleet-observe/.github/workflows/ci.yml |
| Run code | vs-sonic-pi |  | /vs-sonic-pi/src |
| Stop all | vs-sonic-pi |  | /vs-sonic-pi/src |
| Log / output panel | vs-sonic-pi |  | /vs-sonic-pi/src |
| Syntax highlighting | vs-sonic-pi |  | /vs-sonic-pi/src |
| Server detection | vs-sonic-pi |  | /vs-sonic-pi/src |
| Keep-alive heartbeat | vs-sonic-pi |  | /vs-sonic-pi/src |
| Configuration | vs-sonic-pi |  | /vs-sonic-pi/src |
| Run / Stop commands | vs-sonic-pi |  | /vs-sonic-pi/src |
| Examples | vs-sonic-pi |  | /vs-sonic-pi/src |
| Run selection | vs-sonic-pi |  | /vs-sonic-pi/src |
| Recording | vs-sonic-pi |  | /vs-sonic-pi/src |
| Beautify / Align | vs-sonic-pi |  | /vs-sonic-pi/src |
| Tutorial webview | vs-sonic-pi |  | /vs-sonic-pi/src |
| Constitution missions | vs-sonic-pi |  | /vs-sonic-pi/docs/constitution.md |
| Wagtail admin: pages, revisions, media, workflows | zer0-CMS | platform, admin, wagtail | /admin/ |
| Agent suggestions, reviewed in the editor | zer0-CMS | platform, agents, governance | /admin/suggestions/page/ |
| Agent review as a moderation task | zer0-CMS | platform, agents, workflow | /admin/workflows/ |
| Agent runs report | zer0-CMS | platform, agents, reports | /admin/reports/agent-runs/ |
| GraphQL API | zer0-CMS | platform, api, graphql | /graphql/ |
| REST API: agent runs, graph, suggestions, tools | zer0-CMS | platform, api, rest, openapi | /api/v2/docs/ |
| MCP server over the one tool registry | zer0-CMS | platform, api, mcp, agents | /mcp/ |
| Jekyll sites imported and exported byte for byte | zer0-CMS | platform, jekyll, import, export | /zer0-CMS/content/importers/jekyll.py |
| Health, readiness and version probes | zer0-CMS | platform, ops, probes | /readyz |
| Request ids, the error envelope and structured logs | zer0-CMS | platform, ops, logging, errors | /api/v2/docs/ |
| The studio: write, create and publish | zer0-CMS | studio, web, editor, publishing | /studio/write |
| The studio's review inbox and revisions | zer0-CMS | studio, web, review, agents, governance | /studio/review |
| Agent runs with a live step timeline | zer0-CMS | studio, web, agents | /studio/ai |
| The studio's AI area: assistants, pipelines, output schemas, providers and models | zer0-CMS | studio, web, ai, assistants, pipelines, providers | /studio/ai |
| Briefs, conversations and the editor's AI panel | zer0-CMS | studio, web, ai, briefs, conversations, editor | /studio/create/briefs |
| The studio's Outbox desk: the belt, arena trials and the claim desk | zer0-CMS | studio, web, outbox, belt, claim-desk, pipelines | /studio/outbox |
| A site's Voice tab: every layer of its voice, who reads it, and the guard on a text | zer0-CMS | studio, web, sites, voice, brand | /studio/sites |
| Editorial directives become briefs, and the page that answers one closes it | zer0-CMS | studio, web, sites, briefs, automations, distribution, editorial | /studio/sites |
| Content switches: the outlets' GitHub Actions loops, read against the hub's map and flipped with a reason | zer0-CMS | studio, web, sites, fleet, switches, github | /studio/sites/switches |
| Reputation: a site's Google Business Profile, its reviews, and AI-drafted replies a person approves | zer0-CMS | studio, web, reputation, google, reviews, agents, mcp | /studio/reputation |
| Metadata panel: front matter as typed controls | zer0-CMS | extension, editor | /zer0-CMS/src/panel/panelProvider.ts |
| Dashboard: every site's content in one place | zer0-CMS | extension, dashboard | /zer0-CMS/src/dashboard/dashboardPanel.ts |
| Governed publishing: draft → guard → approve → publish → ledger | zer0-CMS | extension, governance | /zer0-CMS/src/core/governance/ |
| Bundled MCP server for the editor's agents | zer0-CMS | extension, mcp | /zer0-CMS/src/mcp/server.ts |
| HTTP service exposing /healthz and /.well-known/openid-configuration | zer0-id | phase-1 | /zer0-id/go.mod |
| Standard CI gate | zer0-id | ci | /zer0-id/.github/workflows/ci.yml |
| Constitution missions | zer0-id |  | /zer0-id/docs/constitution.md |
| Operational endpoints and a hardened HTTP server | zer0-id | phase-1, security | /zer0-id/main.go |
| Freestanding kernel object and Multiboot2 header build with host gcc/l | zer0-kernel | phase-1 | /zer0-kernel/Makefile |
| Standard CI gate | zer0-kernel | ci | /zer0-kernel/.github/workflows/ci.yml |
| Constitution missions | zer0-kernel |  | /zer0-kernel/docs/constitution.md |


## Requested / Backlog Features


| Title | Repo | Tags | Link |
| --- | --- | --- | --- |
| detect-stack resolved at the caller's pinned ref | .github |  | /.github/.github/workflows/publish.yml |
| Reusable PyPI build with caller-side trusted publishing | .github |  | /.github/.github/workflows/publish.yml |
| Reusable-workflow self-test with publish dry-run | .github |  | /.github/.github/workflows/publish.yml |
| Missions in constitution §1 | bamr87.github.io |  |  |
| Custom 404 page | bamr87.github.io |  |  |
| Machine-readable résumé (JSON Resume) | bamr87.github.io |  |  |
| Quest Log feed and series navigation | bamr87.github.io |  |  |
| Missions in constitution §1 | bashcrawl |  |  |
| Bashcrawl as the source of the 3D dungeon crawl | bashcrawl |  | /bashcrawl/scripts |
| Template gallery | cv-pro |  | /cv-pro/app/src/lib/latex-templates.ts |
| JSON Resume interchange | cv-pro |  | /cv-pro/app/src/lib/cv-json.ts |
| Builder typographic preview | cv-pro |  | /cv-pro/cv/builder/html.ts |
| Fiscal periods, lock dates and period-close entry | djangoerp |  | /djangoerp/journal/models.py |
| Fetch company submissions JSON with rate limiting (10 req/s cap) | edgar-pipeline | phase-1 |  |
| Dagster assets for raw submissions and company facts | edgar-pipeline | phase-2 |  |
| dbt project on DuckDB with staging and mart models | edgar-pipeline | phase-2 |  |
| MLflow-tracked baseline model on filing features | edgar-pipeline | phase-3 |  |
| Export marts consumed by fredgar-ai and law-ai | edgar-pipeline | phase-3 |  |
| k3s cluster provisioning module for a local VM (multipass/libvirt) | fleet-infra | phase-2 |  |
| GitOps controller bootstrap that reconciles charts/ from main | fleet-infra | phase-2 |  |
| Per-service Helm charts for fleet apps (ragio-ai, fredgar-ai) | fleet-infra | phase-3 |  |
| Secrets management via SOPS/age, never plaintext in git | fleet-infra | phase-3 |  |
| Rendered-manifest and IaC policy gate in CI | fleet-infra | phase-2, deep-dive |  |
| Namespace security baseline: restricted Pod Security labels and default-deny NetworkPolicy | fleet-infra | phase-3, deep-dive |  |
| Ktor client fetching hub fleet data | fleet-mobile | phase-2 |  |
| Android app shell with a repo status list | fleet-mobile | phase-2 |  |
| iOS target and Compose Multiplatform UI | fleet-mobile | phase-3 |  |
| Notifications for failing CI and review requests | fleet-mobile | phase-3 |  |
| Bot-run (AI lane) status view | fleet-mobile | phase-3, deep-dive |  |
| Sign-in through zer0-id (OIDC) | fleet-mobile | phase-3, deep-dive |  |
| Offline snapshot and freshness stamp | fleet-mobile | phase-2, deep-dive |  |
| Deep links to the PR or failing run on GitHub | fleet-mobile | phase-2, deep-dive |  |
| Prometheus scrapes the collector's own metrics | fleet-observe | phase-1 |  |
| Grafana datasource and a fleet overview dashboard provisioned from fil | fleet-observe | phase-2 |  |
| OTLP instrumentation guide and example for a fleet service | fleet-observe | phase-2 |  |
| Alerting rules for service availability | fleet-observe | phase-3 |  |
| Helm deployment onto fleet-infra | fleet-observe | phase-3 |  |
| Missions in constitution §1 | fleet-observe |  |  |
| Trace backend (Grafana Tempo) | fleet-observe | phase-4 |  |
| Logs pipeline over OTLP | fleet-observe | phase-4 |  |
| Fleet activity log ingest and dashboard | fleet-observe | phase-4 |  |
| Autocomplete | vs-sonic-pi |  | /vs-sonic-pi/src |
| Hover documentation | vs-sonic-pi |  | /vs-sonic-pi/src |
| Error reporting | vs-sonic-pi |  | /vs-sonic-pi/src |
| Status bar | vs-sonic-pi |  | /vs-sonic-pi/src |
| Daemon auto-start | vs-sonic-pi |  | /vs-sonic-pi/src |
| Cue log | vs-sonic-pi |  | /vs-sonic-pi/src |
| MIDI monitor | vs-sonic-pi |  | /vs-sonic-pi/src |
| Audio scope | vs-sonic-pi |  | /vs-sonic-pi/src |
| Multi-buffer workspaces | vs-sonic-pi |  | /vs-sonic-pi/src |
| Missions in constitution §1 | zer0-CMS |  |  |
| JWKS endpoint with a generated signing key | zer0-id | phase-1 |  |
| Authorization code + PKCE flow with a client registry | zer0-id | phase-2 |  |
| ID token and access token issuance (RS256/EdDSA) | zer0-id | phase-2 |  |
| WebAuthn passkey registration and login | zer0-id | phase-3 |  |
| Conformance test run against the OpenID suite | zer0-id | phase-3 |  |
| Signing-key rotation with JWKS overlap | zer0-id | phase-4 |  |
| Persistent storage with SQLite backend | zer0-id | phase-4 |  |
| Structured auth audit log | zer0-id | phase-4 |  |
| Accessible passkey login UI | zer0-id | phase-4 |  |
| Kernel ELF links with a linker script and boots in QEMU (grub-mkrescue | zer0-kernel | phase-1 |  |
| Serial and VGA text output drivers | zer0-kernel | phase-2 |  |
| IDT, exceptions and timer interrupts | zer0-kernel | phase-2 |  |
| Paging and physical frame allocator | zer0-kernel | phase-3 |  |
| Round-robin scheduler and a minimal shell | zer0-kernel | phase-3 |  |


---

*This index is generated automatically by `/scripts/generate_features_index.py`.


Last updated: 2026-12-13T02:15:02Z