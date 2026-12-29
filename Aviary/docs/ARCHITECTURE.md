# Aviary Architecture

Aviary is a unified system with three layers and two engines. This document
explains how they fit together, where the code came from, and how it runs.

---

## Layers

| Layer | Directory | Language | Role |
| --- | --- | --- | --- |
| Agency | `personas/` | Markdown + YAML frontmatter | 268 specialized agent personas |
| Orchestration | `orchestrator/` | Python 3.10+ (stdlib only) | registry, config, CLI, dispatch |
| Data acquisition | `engines/scraper/` | TypeScript / Node | crawl, render, scrape, extract, search |
| Revenue | `engines/outreach/` | Python 3.11+ | prospecting, sequencing, sending, CRM |

The orchestrator never reimplements an engine. It knows where the engines
are, how to reach them, and how to present their results under one CLI.

---

## Provenance

Aviary is assembled from three upstream projects. The revisions below are the
exact commits vendored into this repository.

| Upstream | Revision | License | Aviary directory | Aviary layer |
| --- | --- | --- | --- | --- |
| `msitarzewski/agency-agents` | `8ae6164602c95ca78828b148b9052460ee426885` | MIT | `personas/` | Agency |
| `firecrawl/firecrawl` | `e8f98a02ecaabd578fb2868f096924e229d879f0` | AGPL-3.0-or-later | `engines/scraper/` | Web Scraper & Crawler |
| `ethanplusai/sellbird` | `25ec83978b21d16ae20779d09bfea113f37f0ef8` | AGPL-3.0-only | `engines/outreach/` | Outreach Engine & CRM |

Upstream license texts are preserved in `LICENSES/` and summarized in
`THIRD_PARTY_NOTICES.md`. Aviary's own code is Copyright (c) 2026 Aviary
Contributors and is licensed under AGPL-3.0 so the combined work can be
distributed under one terms set.

### Curated subsets

The two engines are **curated subsets** of their upstream projects, not
verbatim copies. Material that has no role in running or integrating Aviary —
extra language SDKs, demo examples, test sites, CI configuration, marketing
docs, and standalone binaries — was removed. The exact list is in
[`CLEANUP.md`](CLEANUP.md). The revisions above are the upstream revisions the
subsets were taken from.

---

## Runtime topology

```
Browser / agent runtime
        │
        ▼
   aviary CLI  ──────────────►  personas/*.md
        │
        ├──► scraper engine   http://127.0.0.1:3002   (Node / pnpm)
        │      └── playwright service, html-to-md service
        │
        └──► outreach engine  http://127.0.0.1:5555   (Python / FastAPI)
               └── mail provider integrations, SQLite state
```

Both engines bind to loopback by default. The scraper engine is an HTTP API;
the outreach engine exposes a dashboard and a CLI.

---

## Data flow example

A typical Aviary workflow:

1. **Acquire** — `aviary scrape <url>` asks the scraper engine for clean
   markdown and structured data.
2. **Decide** — an agency persona (for example *Outbound Strategist* or
   *Pipeline Analyst*) reasons over the extracted data.
3. **Act** — `aviary outreach <command>` hands the result to the outreach
   engine, which manages the prospect record, sequence, send, and replies.

The orchestrator passes data between these steps; it does not own the logic.

---

## Configuration

`config/aviary.yaml` is the single source of truth. Environment variables in
`config/.env` override it. See the table in the root `README.md`.

---

## Naming policy

Aviary is the product name. The repository, CLI, configuration, scripts, and
documentation use Aviary exclusively.

Upstream identifiers remain in two places, both required:

1. **License notices** — MIT and AGPL require copyright notices to be retained.
   These live in `THIRD_PARTY_NOTICES.md` and `LICENSES/`.
2. **Vendored source** — package names inside `engines/` are left intact so the
   code runs unmodified.

There is no upstream branding in Aviary's own surfaces.

---

## Security boundaries

- Loopback binding by default for both engines.
- Outreach dashboard requires a local token; it is not exposed.
- Secrets live in `config/.env`, which is git-ignored.
- The scraper engine is the only component that makes outbound web requests.
- Persona files are plain markdown and contain no executable code.
