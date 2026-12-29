# Cleanup log

Aviary keeps a lean repository. This log records what was removed from the
vendored engines and why, so the curation is auditable. Everything removed is
recoverable from the upstream revisions listed in
[`ARCHITECTURE.md`](ARCHITECTURE.md).

---

## Removed from the scraper engine

| Path | Reason |
| --- | --- |
| `.github/` | upstream CI, issue templates, code owners — not part of the product |
| `img/` | brand logos |
| `examples/` (except `examples/kubernetes`) | demo applications; Kubernetes manifests kept for self-hosting |
| `skills/`, `firecrawl-skills/`, `firecrawl-workflows/`, `firecrawl-cli/`, `firecrawl-cli-skills/` | AI-agent skill/workflow catalogues; Aviary has its own persona layer |
| `AGENTS.md`, `CLAUDE.md` | upstream AI-agent instructions |
| `CONTRIBUTING.md` | upstream contribution process |
| `apps/dot-net-sdk`, `apps/elixir-sdk`, `apps/go-sdk`, `apps/java-sdk`, `apps/php-sdk`, `apps/ruby-sdk`, `apps/rust-sdk` | client SDKs in languages Aviary does not use; JS and Python SDKs are kept |
| `apps/test-suite/` | separate upstream test application |
| `apps/go-html-to-md-service/` | standalone service; the API embeds `apps/api/sharedLibs/go-html-to-md` |
| `apps/local/` | standalone Rust binary, a separate product |
| `apps/siem/` | Azure Sentinel deployment config |
| `apps/redis/` | Fly.io deployment config; the compose stack uses the upstream Redis image |
| `apps/api/native/` | **kept** — built into the API Docker image |
| `apps/api/samples/`, `apps/api/requests*.http`, `apps/api/audit-ci.jsonc` | sample requests and CI-only audit config |
| `.gitmodules` | submodule pointers for the removed Go SDK |

## Removed from the outreach engine

| Path | Reason |
| --- | --- |
| `.github/` | upstream CI and issue templates |
| `docs/` | marketing docs, screenshots, and a 4 MB dashboard GIF |
| `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md` | upstream community/process docs |
| `CLAUDE.md` | upstream AI-agent instructions |
| `harvey/` | legacy pre-rename command; removed from `pyproject.toml` too |
| `tests/test_legacy.py` | tested the removed legacy command as well as the migration helper |

## Removed from the Aviary layer

| Path | Reason |
| --- | --- |
| `orchestrator/aviary.egg-info/`, `__pycache__/` | build artifacts and caches |

## Orchestrator code cleanup

- Removed the unused `resolve()` helper.
- Wired environment overrides into `load_config()` so `config/.env` and
  process environment variables actually override `config/aviary.yaml`, as the
  README documents.
- Removed the unused `pathlib` import in `cli.py`.
- Corrected the default outreach port in code to match `config/aviary.yaml`
  (`5555`).

## Test adjustments

Two upstream tests referenced material that was removed:

- `engines/outreach/tests/test_discover.py` asserted that TinyFish's
  published limits were not overstated in `README.md`, `CLAUDE.md`,
  `.env.example`, and `CHANGELOG.md`. It now checks the docs Aviary ships
  (`README.md`, `.env.example`).
- `engines/outreach/tests/test_legacy.py` was removed with the legacy command
  it covered.

## What was deliberately kept

- Both engines' **test suites** (`apps/api/src/__tests__`, `engines/outreach/tests`).
- The API's **native** build (`apps/api/native`) — required by the Docker build.
- The **test fixture site** (`apps/test-site`) — used by the API's tests.
- **Kubernetes manifests** (`examples/kubernetes`) — referenced by `SELF_HOST.md`.
- The **JS and Python SDKs** — usable clients for the scraper API.
- All **license and notice files**.
