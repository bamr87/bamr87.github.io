---
layout: default
title: "Features Index (Consolidated)"
description: "Automatically generated index of features across the bamr87 repositories."
permalink: /about/features/
sidebar:
  nav: about
date: 2024-12-08T14:08:06-07:00
lastmod: 2026-12-09T02:12:33Z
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
| SEC EDGAR sync and ingest | fredgar-ai |  | /fredgar-ai/src/sec_edgar |
| Financial data warehouse | fredgar-ai |  | /fredgar-ai/src/warehouse |
| REST API v1 | fredgar-ai |  | /fredgar-ai/src/api |
| React dashboard | fredgar-ai |  | /fredgar-ai/frontend/src |
| Versioned reference data | fredgar-ai |  | /fredgar-ai/data/reference |
| Leadership narrative analyzer (optional AI) | fredgar-ai |  | /fredgar-ai/src/warehouse/services/leadership_ai.py |
| Core finance formulas and ratio metrics | fredgar-ai | metrics, ratios, valuation | /fredgar-ai/src/warehouse/services/finance_formulas.py |
| FRED transforms and vintages | fredgar-ai | macro, fred, transforms, vintages | /fredgar-ai/src/public_data/services/transforms.py |
| Company metric vs macro overlay | fredgar-ai | macro, fred, charts | /fredgar-ai/src/warehouse/services/macro_overlay.py |
| Python package with an EDGAR User-Agent config and tests | fredgar-ai | edgar-pipeline, phase-1 | /fredgar-ai/edgar-pipeline/src/edgar_pipeline/config.py |
| CI gate for the EDGAR pipeline | fredgar-ai | edgar-pipeline, ci | /fredgar-ai/.github/workflows/ci.yml |
| One-command install of the Claude lanes | githubai |  | /githubai/setup |
| Repo-type profiles | githubai |  | /githubai/profiles |
| Issue triage | githubai |  | /githubai/.github/workflows/claude-triage.yml |
| Implement and auto-merge lanes | githubai |  | /githubai/.github/workflows/claude-implement.yml |
| PR review, maintenance and release lanes | githubai |  | /githubai/.github/workflows/claude-review.yml |
| GitHub App relay and org policy | githubai |  | /githubai/app |
| Constitution missions | githubai |  | /githubai/docs/constitution.md |
| The agent identity App | githubai |  | /githubai/app/identity |
| Drag-and-drop canvas | gitorio |  | /gitorio/app/src/canvas |
| Blueprint → Actions workflow compiler with vitest invariant tests | gitorio |  | /gitorio/app/src/compiler |
| Demo mode ?demo=1 on a fixture-backed three-repo fleet | gitorio |  | /gitorio/app/src/demo |
| Fleet Ops cockpit and telemetry views | gitorio |  | /gitorio/app/src/fleet |
| Packages absorbed under packages/ | gitorio |  | /gitorio/packages |
| Docker and VS Code task/debug workflows | gitorio |  | /gitorio/.vscode/tasks.json |
| Constitution missions | gitorio |  | /gitorio/docs/constitution.md |
| Framework addon with zero-dependency test runner | godotgo |  | /godotgo/framework/addons |
| Sample games: orb-run, leap, swarm, shift, cascade, shellkeep | godotgo |  | /godotgo/games |
| Tools: install_godot, verify, run, export, new_game | godotgo |  | /godotgo/tools |
| Generated placeholder sprites/sounds/meshes | godotgo |  | /godotgo/tools/gen_assets.py |
| Docker image and CI verifying every project in parallel | godotgo |  | /godotgo/docker/Dockerfile |
| Claude Code settings | godotgo |  | /godotgo/.claude/settings.json |
| Shellkeep: a 3D dungeon crawl that teaches the command line | godotgo |  | /godotgo/games/shellkeep |
| Parallax backgrounds | godotgo |  | /godotgo/framework/addons/godotgo/util/parallax.gd |
| Jekyll site generation | it-journey | site, jekyll, build | / |
| Algolia Search indexing | it-journey | search, algolia | /search/ |
| Auto features index generation | it-journey | automation, features | /about/features/ |
| Quest collection | it-journey |  | /quests/ |
| Interactive terminal interface | it-journey |  | /it-journey/journey.sh |
| Docker development and quest validation | it-journey |  | /it-journey/docker-compose.yml |
| Quest validation workflow | it-journey |  | /it-journey/.github/workflows/quest-validation.yml |
| Front matter validation | it-journey |  | /it-journey/.github/workflows/frontmatter-validation.yml |
| Link health check | it-journey |  | /it-journey/scripts/validation/link-checker.py |
| PRD synchronization (prd-machine) | it-journey |  | /it-journey/scripts/prd-machine |
| Quest Atom feed | it-journey | feed, atom, quests | /quests/feed.xml |
| Quest page feedback | it-journey | feedback, quests, issues | /quests/ |
| In-memory get/put/delete API with unit tests | kvlite | phase-1 | /kvlite/src/main.rs |
| Standard CI gate | kvlite | ci | /kvlite/.github/workflows/ci.yml |
| Data ingestion and knowledge graph foundation | law-ai |  | /law-ai/backend/law_ai/ingestionapp |
| Core agent crews | law-ai |  | /law-ai/backend/law_ai/agents_runtime |
| LSAT Learning Lab | law-ai |  | /law-ai/backend/law_ai/lsat |
| Provenance and audit log | law-ai |  | /law-ai/backend/law_ai/audit |
| LegalBench evaluation harness | law-ai |  | /law-ai/backend/law_ai/eval |
| News sections Hacks / Tools / Field notes / Wire under pages/_posts/ | lifehacker.dev |  | /lifehacker.dev/pages/_posts |
| Machine-readable brand in _data/brand/ | lifehacker.dev |  | /lifehacker.dev/_data/brand |
| Content backlog _data/backlog.yml with a custom merge driver | lifehacker.dev |  | /lifehacker.dev/_data/backlog.yml |
| Wire assignment editor _data/wire/sources.yml | lifehacker.dev |  | /lifehacker.dev/_data/wire/sources.yml |
| Offline-generated cover art | lifehacker.dev |  | /lifehacker.dev/scripts/preview |
| CI harness: Pages safe-mode build plus front-matter,… | lifehacker.dev |  | /lifehacker.dev/.github/workflows/ci.yml |
| Author personas in _data/authors.yml | lifehacker.dev |  | /lifehacker.dev/_data/authors.yml |
| Page feedback: Improve this page | lifehacker.dev |  | /lifehacker.dev/_config.yml |
| Constitution missions | lifehacker.dev |  | /lifehacker.dev/docs/constitution.md |
| Sub-agencies: self-contained site trees under agencies/ | lifehacker.dev |  | /lifehacker.dev/agencies |
| Wargames agency at /wargames/ | lifehacker.dev |  | /lifehacker.dev/pages/_wargames |
| TCP connect probe for host:port with timeout, exposed as a CLI subcommand | netprobe | phase-1 | /netprobe/main.go |
| Standard CI gate | netprobe | ci | /netprobe/.github/workflows/ci.yml |
| CLI: scan, ingest | ocrmd |  | /ocrmd/ocrmd/cli.py |
| Local OCR: Apple Vision + RapidOCR voting (Tesseract… | ocrmd |  | /ocrmd/ocrmd/ocr.py |
| Vision-model providers: Anthropic (default) and xAI | ocrmd |  | /ocrmd/ocrmd/llm.py |
| Corpus per document | ocrmd |  | /ocrmd/ocrmd/store.py |
| Exports: md, txt, json, jsonl | ocrmd |  | /ocrmd/ocrmd/export |
| Structured-data ETL pipelines and destinations | ocrmd |  | /ocrmd/ocrmd/etl.py |
| Component identification in figures | ocrmd |  | /ocrmd/ocrmd/pipelines/components.yaml |
| Constitution missions | ocrmd |  | /ocrmd/docs/constitution.md |
| Phone app for iOS and Android | ocrmd |  | /ocrmd/mobile/ |
| Paired-device access and the /api/v1 contract | ocrmd |  | /ocrmd/ocrmd/web/v1.py |
| Agents: scout (env/clock), claimant-a (fast), claimant-b… | outbox |  | /outbox/agents |
| CLI: init, run, watch, score, suite, relay | outbox |  | /outbox/src/outbox/cli.py |
| Task families: stale_fact, ambiguous, deadline | outbox |  | /outbox/tasks |
| Relay to inboxes + ledger.jsonl | outbox |  | /outbox/src/outbox/mailbox.py |
| Scoring: winner, correctness, confidence inversion, retracts | outbox |  | /outbox/src/outbox/score.py |
| Belt profile: handoff messages through one gapless, crash-repairable relay | outbox |  | /outbox/src/outbox/belt.py |
| Claim desk: race a draft's claims, resolve later, calibrate | outbox |  | /outbox/src/outbox/claimdesk.py |
| Local end-to-end proof of the platform plan across the sibling repos | outbox |  | /outbox/e2e/run.py |
| Constitution missions | outbox |  | /outbox/docs/constitution.md |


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
| Core product roadmap | fredgar-ai |  |  |
| Advanced / growth features | fredgar-ai |  |  |
| Institutional holdings (13F) | fredgar-ai |  |  |
| Watchlist and new-filing alerts | fredgar-ai |  |  |
| Fetch company submissions JSON with rate limiting (10 req/s cap) | fredgar-ai | edgar-pipeline, phase-1 |  |
| Dagster assets for raw submissions and company facts | fredgar-ai | edgar-pipeline, phase-2 |  |
| dbt project on DuckDB with staging and mart models | fredgar-ai | edgar-pipeline, phase-2 |  |
| MLflow-tracked baseline model on filing features | fredgar-ai | edgar-pipeline, phase-3 |  |
| Export marts consumed by fredgar-ai and law-ai | fredgar-ai | edgar-pipeline, phase-3 |  |
| Constitution missions (edgar-pipeline) | fredgar-ai | edgar-pipeline, governance |  |
| Harness Studio live map (Observe over fleetgraph/v1) | gitorio |  | /gitorio/app/src/map |
| Design fragments from the blueprint editor | gitorio |  | /gitorio/app/src/canvas |
| Manage via confirm-gated hub console ops | gitorio |  | /gitorio/app/src/fleet |
| Console embed of the live map | gitorio |  | /gitorio/app/src/state |
| JEV numbering and main-only generated files | gitorio |  | /gitorio/features |
| Engine/API layer over fleetgraph/v1 | gitorio |  | /gitorio/app/src |
| Plugin SDK: node types, engine adapters, config-driven behavior | gitorio |  | /gitorio/app/src/machines |
| Community release 1.0 | gitorio |  | /gitorio/release-please-config.json |
| PerfectPixel Studio sprite-sheet import | godotgo |  | /godotgo/framework/addons |
| Missions in constitution §1 | godotgo |  |  |
| Shellkeep as the engine for command-line dungeons, with a web build | godotgo |  | /godotgo/games/shellkeep |
| Blog posts | it-journey |  | /posts/ |
| Documentation section | it-journey |  | /docs/ |
| Jupyter notebooks | it-journey |  | /notebooks/ |
| Quest editorial charter | it-journey | governance, editorial, quests |  |
| Editorial charter CI checks | it-journey | governance, ci, quests |  |
| Missions in constitution §1 | it-journey |  |  |
| Write-ahead log with crash recovery | kvlite | phase-1 |  |
| SSTable flush and point lookups across levels | kvlite | phase-2 |  |
| Background compaction and bloom filters | kvlite | phase-2 |  |
| Raft leader election and log replication | kvlite | phase-3 |  |
| Network API (gRPC) and a CLI client | kvlite | phase-3 |  |
| Missions in constitution §1 | kvlite |  |  |
| Interactive knowledge graph explorer | law-ai |  | /law-ai/backend/law_ai/graph |
| Analysis Studio | law-ai |  | /law-ai/backend/law_ai/analysis |
| Matters workspace | law-ai |  | /law-ai/backend/law_ai/matters |
| Multi-agent collaboration and GraphRAG (Phase 2) | law-ai |  |  |
| Expansion (Phase 3) | law-ai |  |  |
| Global norm taxonomy and ontology | law-ai |  |  |
| Open legal corpus adoption plan | law-ai |  |  |
| AI governance register | law-ai |  |  |
| Obligation and control crosswalk | law-ai |  |  |
| Bounded rules-as-code pilots | law-ai |  |  |
| Temporal validity and horizon scanning | law-ai |  |  |
| Governance-as-code fleet worked example | law-ai |  |  |
| LSAT Section (exam) mode | law-ai |  |  |
| LSAT performance by question type | law-ai |  |  |
| External citation verification | law-ai |  |  |
| GraphRAG retrieval benchmark | law-ai |  |  |
| lawmode legal-risk review for code (folded in) | law-ai |  | /law-ai/backend/law_ai/lawmode |
| Hub-originated publishing in character voice | lifehacker.dev |  | /lifehacker.dev/_data/hub_intake.yml |
| Concurrent port range scan with rate limiting | netprobe | phase-1 |  |
| DNS lookup subcommand (A/AAAA/MX/TXT) | netprobe | phase-2 |  |
| Traceroute view | netprobe | phase-2 |  |
| Bubble Tea TUI dashboard combining probes | netprobe | phase-3 |  |
| JSON output for scripting | netprobe | phase-3 |  |
| Missions in constitution §1 | netprobe |  |  |
| HTTP probe | netprobe | phase-3 |  |
| Ping (TCP-connect, ICMP where permitted) | netprobe | phase-2 |  |
| Configurable probe timeout | netprobe | phase-1 |  |
| On-machine vision pass (local VLM cross-check) | ocrmd |  | /ocrmd/ocrmd/llm.py |
| Structure-aware digital-PDF path | ocrmd |  | /ocrmd/ocrmd/pdfsrc.py |
| Table-structure reconstruction for camera scans | ocrmd |  | /ocrmd/ocrmd/ocr.py |


---

*This index is generated automatically by `/scripts/generate_features_index.py`.


Last updated: 2026-12-09T02:12:33Z