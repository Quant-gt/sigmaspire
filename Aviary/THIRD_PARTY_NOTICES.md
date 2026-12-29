# Third-Party Notices

Aviary is a combined work. It vendors three upstream projects so they can be
developed and shipped as one system. Each upstream keeps its own license, and
those licenses require that the copyright notices below be retained. Nothing
in Aviary removes or replaces them.

The full license texts are in [`LICENSES/`](LICENSES/).

---

## 1. Agency personas — MIT

**Upstream:** `agency-agents` (AgentLand)
**License:** MIT — see [`LICENSES/agency-agents-MIT.txt`](LICENSES/agency-agents-MIT.txt)
**Copyright:** Copyright (c) 2025 AgentLand Contributors
**Used in Aviary as:** the 268 agent personas in `personas/`

Permission is granted, free of charge, to any person obtaining a copy of this
software and associated documentation files, to deal in the software without
restriction, including without limitation the rights to use, copy, modify,
merge, publish, distribute, sublicense, and/or sell copies of the software,
subject to the condition that the above copyright notice and this permission
notice are included in all copies or substantial portions of the software.

---

## 2. Outreach engine — AGPL-3.0-only

**Upstream:** `sellbird` (formerly Harvey)
**License:** GNU Affero General Public License, version 3 only — see
[`LICENSES/sellbird-AGPL-3.0.txt`](LICENSES/sellbird-AGPL-3.0.txt) and
[`LICENSES/sellbird-NOTICE.txt`](LICENSES/sellbird-NOTICE.txt)
**Copyright:** Copyright (C) 2026 Ethan Rogers and the Sellbird contributors
**Used in Aviary as:** the Outreach Engine & CRM in `engines/outreach/`

The AGPL that governs this component also governs Aviary's combined
distribution. If you run Aviary as a network service, section 13 of the AGPL
requires you to offer users the corresponding source.

---

## 3. Web scraper & crawler engine — AGPL-3.0-or-later

**Upstream:** `firecrawl`
**License:** GNU Affero General Public License, version 3 or (at your option)
any later version — see [`LICENSES/firecrawl-AGPL-3.0.txt`](LICENSES/firecrawl-AGPL-3.0.txt)
**Copyright:** Copyright (c) 2024 Sideguide Technologies Inc.
**Used in Aviary as:** the Web Scraper & Crawler engine in `engines/scraper/`

---

## 4. Harness & Agent Performance Optimization System — MIT

**Upstream:** `ECC` (Everything Claude Code / Agent Harness Performance Optimization System)
**License:** MIT — see [`LICENSES/ecc-MIT.txt`](LICENSES/ecc-MIT.txt)
**Copyright:** Copyright (c) 2025 Affaan Mustafa
**Used in Aviary as:** the execution harness, rules, and AgentShield guardrails in `harness/`

---

## Notes on branding and attribution

Aviary is the product name for the unified system. The upstream component
names remain in the vendored source and in the notices above because their
licenses require it; renaming or deleting those notices would breach the
licenses and is not something Aviary does. All user-facing surfaces — the
repository, the CLI, the configuration, and this documentation — use Aviary.
