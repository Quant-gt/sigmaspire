# Aviary: Autonomous AI Agency & Client Acquisition Engine

**Aviary** is a unified, locally hosted autonomous outreach system that turns raw company websites into qualified client conversations. It combines deep web intelligence, specialized agency strategists, an execution harness with security guardrails, and a human-in-the-loop email dispatch engine—all operating directly on your local machine.

Everything is branded **Aviary**, self-contained, runs locally, and retains upstream licensing compliance in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

---

## 🏛️ Architecture & The Seven Pillars

Aviary organizes its capabilities and **340 specialized agency personas** across **seven product pillars**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                         AVIARY                                         │
├───────────────────┬──────────────────────────┬─────────────────────────┬───────────────┤
│  AGENCY PERSONAS  │  WEB SCRAPER & CRAWLER   │  OUTREACH ENGINE & CRM  │    HARNESS    │
│  340 Specialists  │  Headless Deep Scraper   │  SQLite Memory & Outbox │  AgentShield  │
│  (7 Pillars)      │  (Signals & Markdown)    │  (Approval Gate & Send) │ 328 Skills/TDD│
└───────────────────┴──────────────────────────┴─────────────────────────┴───────────────┘
```

| Pillar | Personas | Practices Included | Purpose & Role |
| :--- | :---: | :--- | :--- |
| **Sales** | 14 | `sales`, `finance` | Pipeline, discovery, deal strategy, pricing, and revenue modeling. |
| **Marketing** | 54 | `marketing`, `paid-media`, `design` | Brand, content, growth, positioning, and paid acquisition across channels. |
| **Product** | 20 | `product`, `project-management`, `support`, `research` | Market discovery, PRDs, delivery, user research, and operational rhythm. |
| **Engineering** | 72 | `engineering`, `game-development` | Software architecture, system design, scalable code, and infrastructure. |
| **Harness & Guardrails** | 93 | `testing`, `security`, `harness` | Complete ECC suite: 72 harness agents, 328 skills, 99 commands, AgentShield guardrails. |
| **Web Scraper & Crawler** | 19 | `gis`, `spatial-computing` | Web crawling, DOM parsing, structured markdown extraction, and signal intelligence. |
| **Outreach Engine & CRM** | 68 | `specialized`, `academic`, `healthcare` | Prospecting, cold email copy, contact verification, outbox reviews, and inbox dispatch. |

---

## ⚡ Quick Start

Aviary includes native 1-click execution scripts for Windows (`.bat` and `.ps1`).

### 1. Verify Installation & Health
```bash
.\run_aviary.bat doctor
```

### 2. View the Seven Pillars & Personas
```bash
# View summary of all 7 pillars
.\run_aviary.bat pillars

# List personas under a specific pillar
.\run_aviary.bat list --pillar harness
.\run_aviary.bat list --pillar sales

# Inspect a persona's prompt & directives
.\run_aviary.bat show sales-outbound-strategist
```

### 3. Extract Web Intelligence (Embedded Scraper)
```bash
.\run_aviary.bat enrich https://stripe.com
```

### 4. Synthesize Personalized Outreach & Stage into Outbox
```bash
.\run_aviary.bat pitch --url https://example.com --persona sales-outbound-strategist --offer "AI automated client acquisition workflows" --name Alex --role "Head of Growth" --stage
```

### 5. Review & Approve Drafts
```bash
# Review pending drafts in terminal
.\run_aviary.bat outbox

# Approve all queued drafts
.\run_aviary.bat outbox --approve-all

# Launch the visual web dashboard (http://localhost:8000)
.\run_aviary.bat dashboard
```

### 6. Engineering Harness & AgentShield Security Scan
```bash
# View active harness rules, skills, and coding standards
.\run_aviary.bat harness

# Run workspace secret leakage and security audit
.\run_aviary.bat scan
```

---

## 🚀 Running Batch Campaigns

To run an automated campaign across a list of target companies, pass a CSV file (e.g., [sample_leads.csv](file:///c:/Users/ssbis/Downloads/AI/sample_leads.csv)):

```bash
.\run_aviary.bat campaign --file sample_leads.csv --persona sales-outbound-strategist --offer "B2B client acquisition workflows"
```

### Automated Campaign Sequence:
1. **Live Web Crawl**: Embedded Playwright headless Chromium visits each target URL and extracts copy, meta tags, and detected tech stack.
2. **Strategy Synthesis**: The selected Agency Persona structures a 3-touch cadence (Observation Hook, Value Bump, Soft Breakup).
3. **CRM Ingestion**: Leads and companies are saved into the local SQLite database ([aviary.db](file:///c:/Users/ssbis/Downloads/AI/outreach/data/aviary.db)).
4. **Outbox Staging**: All generated sequences enter the Aviary Outbox marked `pending_review` for human approval before sending.

---

## 📂 Project Structure

```
AI/
├── config/             # Unified system configuration (aviary.yaml)
├── docs/               # System documentation, architecture & persona roster
├── personas/           # 268 specialized agency personas across 18 practices
├── crawler/            # Web Scraper & Crawler engine (Playwright headless Chromium & parser)
├── outreach/           # Outreach Engine & CRM (Local SQLite DB, state manager, outbox gate)
│   └── data/
│       └── aviary.db   # Local state, leads, and outbox store
├── harness/            # Execution harness, coding standards, and AgentShield scanner
│   ├── rules/          # Coding style, security, and testing rulebooks
│   ├── skills/         # Procedural TDD and engineering workflows
│   └── guardrails.py   # Secret leak detector and quality scanner
├── LICENSES/           # Upstream component licenses
├── THIRD_PARTY_NOTICES.md # Legal attribution notices
├── aviary/             # Core unified Python orchestration package
│   ├── agency/         # Persona loader, registry & 6-pillar model
│   ├── intelligence/   # Web scraper and buying signal extractor
│   ├── synthesis/      # Multi-touch cold email generator
│   ├── outreach/       # CRM and Outbox database bridge
│   └── cli.py          # Unified CLI interface
├── aviary_engine.py    # Main engine entrypoint
├── run_aviary.bat      # 1-click Windows Batch launcher
├── run_aviary.ps1      # 1-click Windows PowerShell launcher
└── sample_leads.csv    # Sample campaign batch file
```

---

## ⚙️ Configuration (`config/aviary.yaml`)

Aviary functions 100% locally with zero external API fees using local headless browser automation and deterministic heuristics.

To optionally connect external cloud providers, create a `.env` file in the root:

```env
# Optional: External LLM providers for dynamic copy generation
ANTHROPIC_API_KEY=your_anthropic_key
OPENAI_API_KEY=your_openai_key
GEMINI_API_KEY=your_gemini_key

# Optional: Cloud crawler proxy
CRAWLER_API_KEY=your_crawler_api_key
```
