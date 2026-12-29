# Installing Aviary

Aviary has three parts. Install the orchestrator first, then whichever engines
you need.

---

## Prerequisites

| Component | Requirement |
| --- | --- |
| Orchestrator | Python 3.10+ |
| Scraper engine | Node.js 22+, pnpm, Docker (for Redis/Postgres) |
| Outreach engine | Python 3.11+ |

---

## 1. Orchestrator

```bash
cd aviary
python3 -m pip install -e orchestrator
aviary doctor
```

`aviary doctor` checks the persona roster, both engine directories, the
configuration file, and the license notices.

---

## 2. Web Scraper & Crawler engine

The scraper engine is a Node/pnpm application.

```bash
cd engines/scraper/apps/api
pnpm install
pnpm dev
```

The API listens on `http://127.0.0.1:3002`. Self-hosting the full stack
(workers, Redis, Postgres, the Playwright service, and the HTML-to-Markdown
service) uses the compose file in `engines/scraper/`; see
`engines/scraper/SELF_HOST.md` for the upstream instructions.

Test it from the repository root:

```bash
aviary scrape https://example.com
```

---

## 3. Outreach Engine & CRM

```bash
python3 -m pip install -e engines/outreach
aviary outreach --help
```

Configure the sender persona and product in `engines/outreach/sellbird.yaml`,
and mail provider credentials in the engine's environment. The dashboard binds
to `127.0.0.1:5555` and is unlocked by a local token.

---

## 4. Verify everything

```bash
python3 scripts/verify.py
aviary pillars
aviary list --pillar engineering | head
```

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `persona count is N, expected 268` | Re-run `python3 scripts/build_roster.py`; confirm `personas/` holds 18 practice directories |
| `scraper engine not reachable` | Start the scraper engine, or set `SCRAPER_HOST` / `SCRAPER_PORT` |
| `outreach engine is missing` | Confirm `engines/outreach/sellbird/` exists |
| `outreach` fails to import | Install the engine: `python3 -m pip install -e engines/outreach` |
| Port already in use | Override `SCRAPER_PORT` or `OUTREACH_PORT` in `config/.env` |

---

## One-command install

```bash
bash scripts/install.sh --with-engines
```

This installs the orchestrator, verifies the roster, and prints the engine
setup commands.
