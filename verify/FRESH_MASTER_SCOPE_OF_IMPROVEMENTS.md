# SigmaSpire Fresh Master Scope of Improvement Catalog (50 Granular Items)

**Audited By:** AI Employees (`markfulton/ai-employees`) & Founder Board (`Jakeschincariol/founder-skill`)  
**Target:** SigmaSpire v2.0 Production Monorepo  
**Status:** Comprehensive Catalog (Zero Omissions: Microstructure, Broker, Cloud, Frontend, SecOps, Compliance, GTM, Monorepo)  
**Date:** 2026-11-11  

---

## Pillar 1: High-Frequency Microstructure & Algo Execution (Items 1–7)

### 1. NSE Freeze-Limit Chunk Slicer
- **Scope:** Hardcode exchange quantity freeze limits (NIFTY: 1,800 qty; BANKNIFTY: 900 qty; FINNIFTY: 1,800 qty; SENSEX: 1,000 qty). Large institutional or multi-account orders exceeding freeze limits must automatically slice into concurrent non-blocking tranches.
- **Impact:** Eliminates broker RMS freeze rejections (`RMS:Exceeds maximum allowable order quantity`).
- **File:** `apps/engine/workers/freeze_slicer.py`
- **Priority & Effort:** P0 • ~45 minutes

### 2. Black-Scholes Greeks In-Memory Caching Layer
- **Scope:** Cache options pricing & Greeks ($\Delta, \Gamma, \Theta, \mathcal{V}, \rho$) with a 250ms TTL per instrument. Only re-evaluate cumulative normal distribution functions when underlying price or IV moves $>0.05\%$.
- **Impact:** Prevents CPU saturation during high-volatility opens (09:15–09:30 IST), saving ~75% compute cycles.
- **File:** `apps/engine/adapters/greeks_cache.py`
- **Priority & Effort:** P1 • ~30 minutes

### 3. Dynamic Rolling 252-Day IV Rank & IV Percentile Calculator
- **Scope:** Calculate real-time Implied Volatility Rank (IVR) and Percentile (IVP) against 1-year historical EOD volatility cones for NIFTY & BANKNIFTY options.
- **Impact:** Blocks delta-neutral option sellers from entering strangles when IVR $< 30$, preventing short premium traps in low-volatility regimes.
- **File:** `apps/engine/workers/iv_regime.py`
- **Priority & Effort:** P1 • ~1 hour

### 4. Anchored Session VWAP with Dynamic $\pm 1\sigma, \pm 2\sigma, \pm 3\sigma$ Bands
- **Scope:** Calculate continuous microsecond-level volume-weighted average price strictly anchored to 09:15:00 IST open, publishing standard deviation volatility bands every 1 second.
- **Impact:** Powers institutional mean-reversion and VWAP-cross execution algorithms with zero lookahead bias.
- **File:** `apps/engine/adapters/vwap_bands.py`
- **Priority & Effort:** P1 • ~45 minutes

### 5. Multi-Leg Execution Leg-Lock Race Condition Eliminator
- **Scope:** When placing iron condors, calendar spreads, or strangles, enforce sequential entry ordering (Long wings first, short core second) within a single async coroutine with a maximum timeout of 8ms between legs.
- **Impact:** Guarantees margin relief before short legs are submitted, preventing broker margin shortfall rejections.
- **File:** `apps/api/app/services/moats.py`
- **Priority & Effort:** P0 • ~30 minutes

### 6. Fill Price vs. Theoretical L1 Touch Slippage Auditor
- **Scope:** On every trade execution fill, log the exact latency (in milliseconds) and execution slippage (in basis points) against the prevailing bid/ask touch at the moment the signal fired.
- **Impact:** Identifies broker routing inefficiencies and toxic order flow degradation.
- **File:** `apps/citadel_ai/retrospective_daemon.py`
- **Priority & Effort:** P1 • ~30 minutes

### 7. Strike Step & Expiry Date Auto-Normalizer
- **Scope:** Utility module that automatically converts spot prices into nearest standard ATM/OTM/ITM strike symbols (e.g., NIFTY 50-point intervals, BANKNIFTY 100-point intervals, MIDCPNIFTY 25-point intervals) across monthly and weekly expiries.
- **Impact:** Removes hardcoded strike math across user strategies; prevents "Invalid Trading Symbol" API errors.
- **File:** `apps/engine/adapters/strike_normalizer.py`
- **Priority & Effort:** P2 • ~25 minutes

---

## Pillar 2: Broker Gateway Matrix & Connection Resilience (Items 8–14)

### 8. WebSocket Ping/Pong Watchdog with Sub-500ms Session Failover
- **Scope:** Implement an async heartbeat watchdog monitoring inbound tick packets. If no packet arrives for $>750\text{ms}$ during market hours, automatically rotate WebSocket credentials and reconnect without dropping order state.
- **Impact:** Prevents zombie feed conditions during exchange connectivity hiccups.
- **File:** `apps/engine/adapters/openalgo.py`
- **Priority & Effort:** P0 • ~45 minutes

### 9. Cross-Broker Routing Failover Adapter
- **Scope:** Unified execution wrapper that can transparently switch routing between Zerodha Kite, DhanHQ, and Fyers if the primary broker returns HTTP 500, 502, or 504.
- **Impact:** Ensures mission-critical emergency liquidation or stop-loss orders always execute even during major broker outages.
- **File:** `apps/engine/adapters/broker_failover.py`
- **Priority & Effort:** P0 • ~1.5 hours

### 10. Morning 08:35 AM Automated NTP Clock-Sync Daemon
- **Scope:** Automated pre-market script that queries `time.google.com` and `in.pool.ntp.org` to check server clock drift. Dispatches warning alert if clock skew $> 200\text{ms}$ before 08:40 AM TOTP generation.
- **Impact:** Eliminates expired TOTP tokens and order timestamp rejection errors.
- **File:** `scripts/check_ntp_sync.py`
- **Priority & Effort:** P1 • ~20 minutes

### 11. Real-Time Peak Margin Shortfall Polling (60s Cadence)
- **Scope:** Background task polling broker available ledger balance versus required portfolio maintenance margin. Triggers amber alert if available cash buffer drops below 15% of peak margin.
- **Impact:** Gives traders early warning to deposit funds or de-risk before broker RMS square-off liquidation.
- **File:** `apps/api/app/routers/risk.py`
- **Priority & Effort:** P1 • ~35 minutes

### 12. Broker RMS Rejection Error Code Normalizer
- **Scope:** Standardized dictionary mapping raw regex/error strings from Zerodha, Dhan, Fyers, and Shoonya into unified error enums (e.g., `CIRCUIT_LIMIT_BREACHED`, `MARGIN_SHORTFALL`, `LOT_SIZE_MISMATCH`, `RATE_LIMIT_EXCEEDED`).
- **Impact:** Enhances UI error toasts and telemetry, turning cryptic broker error codes into actionable user steps.
- **File:** `apps/engine/adapters/rms_error_map.py`
- **Priority & Effort:** P2 • ~30 minutes

### 13. Async Token-Bucket Dispatch Limiter (SEBI 9-OPS & Broker Caps)
- **Scope:** Leaky-bucket / token-bucket rate limiter enforcing exact broker limits (Zerodha: 3 req/s for orders, 10 req/s for quotes; Dhan: 10 req/s; Finvasia: 5 req/s).
- **Impact:** Prevents HTTP 429 "Too Many Requests" bans during fast market moves.
- **File:** `apps/engine/adapters/rate_limiter.py`
- **Priority & Effort:** P0 • ~30 minutes

### 14. Daily 16:30 IST Broker Tradebook CSV/Excel Auto-Reconciler
- **Scope:** Automated script that downloads or ingests the day's broker tradebook and reconciles internal database order IDs against exchange order IDs, highlighting any unrecorded or mismatched trades.
- **Impact:** Catches orphan trades and out-of-sync position counts before the next morning's market open.
- **File:** `scripts/reconcile_tradebook.py`
- **Priority & Effort:** P1 • ~45 minutes

---

## Pillar 3: Database, Storage & Zero-COGS Cloud Infrastructure (Items 15–20)

### 15. PgBouncer Connection Pooler Integration
- **Scope:** Add PgBouncer configuration to `scripts/deploy_free_tier.sh` and `docker-compose.yml` to pool connections between FastAPI workers and TimescaleDB.
- **Impact:** Prevents PostgreSQL connection exhaustion when handling hundreds of concurrent WebSocket tick queries and REST calls on free-tier 1GB RAM instances.
- **File:** `scripts/deploy_free_tier.sh` & `packages/db/pgbouncer.ini`
- **Priority & Effort:** P1 • ~40 minutes

### 16. Continuous Aggregates for 1-Minute and 5-Minute Candles
- **Scope:** Create TimescaleDB continuous aggregate views for 1m and 5m candles automatically calculated from 1-second raw ticks.
- **Impact:** Accelerates multi-timeframe chart rendering by $>10\times$ without running aggregate math in Python memory.
- **File:** `packages/db/migrations/005_timescale_continuous_aggregates.sql`
- **Priority & Effort:** P1 • ~35 minutes

### 17. Redis AOF (Append-Only File) Persistence & Memory Eviction Tuning
- **Scope:** Configure Redis `appendfsync everysec` and `maxmemory-policy volatile-lru` in deployment templates.
- **Impact:** Prevents loss of intraday stop-loss state and order queues during unexpected server reboots.
- **File:** `scripts/deploy_free_tier.sh`
- **Priority & Effort:** P1 • ~20 minutes

### 18. Encrypted Daily Database Backup to Zero-Cost Storage (B2 / S3 Free Tier)
- **Scope:** Automated cron script that runs `pg_dump`, encrypts the archive with AES-256-CBC, and uploads it to Backblaze B2 (10GB free tier) or Cloudflare R2 (10GB free tier).
- **Impact:** Zero-cost disaster recovery; ensures trader trade history and configurations are never lost.
- **File:** `scripts/backup_database.sh`
- **Priority & Effort:** P1 • ~30 minutes

### 19. Systemd Cloudflare Tunnel Watchdog & Auto-Restart
- **Scope:** Configure systemd unit file for `cloudflared` with auto-restart on network drop, watchdog pings, and exponential backoff retry.
- **Impact:** Keeps the public HTTPS domain alive 24/7 without requiring manual SSH intervention if the tunnel drops.
- **File:** `scripts/deploy_free_tier.sh`
- **Priority & Effort:** P0 • ~20 minutes

### 20. Fast Micro-Caching for Public Health & Status Endpoints
- **Scope:** Implement 2-second in-memory caching for `/health`, `/api/v1/openbb/widgets.json`, and `/api/v1/bloomberg/catalog` to absorb high-frequency health probes from UptimeRobot or OpenBB.
- **Impact:** Cuts FastAPI CPU overhead by 90% from external status scrapers.
- **File:** `apps/api/app/routers/bloomberg_terminal.py`
- **Priority & Effort:** P2 • ~15 minutes

---

## Pillar 4: Citadel HQ UI, Next.js 15 Web App & Mobile PWA (Items 21–27)

### 21. Multi-Monitor Pop-Out Windows for Citadel HQ
- **Scope:** Add pop-out buttons allowing users to undock the 3D Volatility Surface, L2 Orderbook Slicer, or Live Position Contingency Table into separate native browser windows across dual/triple monitors.
- **Impact:** Replicates the multi-screen workflow demanded by professional prop traders.
- **File:** `citadel.html` & `apps/web/public/citadel.html`
- **Priority & Effort:** P1 • ~45 minutes

### 22. Mobile & Tablet Touch Gesture Navigation
- **Scope:** Implement left/right swipe listeners on touch devices to transition between Citadel workspaces (`00` to `05`) smoothly on iPads and Android tablets.
- **Impact:** Greatly improves mobile/tablet trader ergonomics without cluttering the screen with tiny navigation buttons.
- **File:** `citadel.html`
- **Priority & Effort:** P1 • ~30 minutes

### 23. Real-Time Ping Latency Pill with Color Cues
- **Scope:** Display a live WebSocket / REST round-trip latency pill in the top Citadel navbar (e.g., `1.8 ms • GREEN`, `24.5 ms • AMBER`, `110 ms • RED`).
- **Impact:** Gives traders immediate visibility into their ISP and broker feed health before executing fast scalps.
- **File:** `citadel.html`
- **Priority & Effort:** P2 • ~25 minutes

### 24. 1-Click Client-Side PDF/PNG Tearsheet Exporter
- **Scope:** Add an export button in Workspace `05 // Founder Board` and `00 // Autopilot` that renders a clean, printable HTML-to-PDF / PNG summary of daily PnL, drawdowns, and Sharpe ratios using `html2canvas` or native print styles.
- **Impact:** Traders can share verified performance tearsheets with clients or investors without manual screenshots.
- **File:** `citadel.html`
- **Priority & Effort:** P2 • ~40 minutes

### 25. High-Contrast WCAG AAA Accessibility Polish
- **Scope:** Audit all text and border contrast ratios in Citadel HQ against WCAG AAA standards (minimum 7:1 for normal text, 4.5:1 for large text) on the dark `#11100E` background.
- **Impact:** Eliminates eye strain during prolonged 6-hour trading sessions; improves accessibility for low-vision traders.
- **File:** `citadel.html`
- **Priority & Effort:** P2 • ~30 minutes

### 26. Next.js 15 App Router Dynamic Import Optimization
- **Scope:** Wrap heavy visualizers (Three.js 3D Volatility Surface, Lightweight Charts, Numba benchmarks) in `dynamic(() => import(...), { ssr: false })` with lightweight skeleton placeholders.
- **Impact:** Slashes initial page bundle size by $>60\%$, accelerating first contentful paint (FCP) to $<0.8\text{s}$.
- **File:** `apps/web/src/app/citadel/page.tsx`
- **Priority & Effort:** P1 • ~35 minutes

### 27. Universal Offline Indicator & Service Worker Cache Fallback
- **Scope:** Enhance `service-worker.js` to cache static CSS/JS/HTML assets and display an unobtrusive offline badge if internet connection drops, preserving chart state until reconnection.
- **Impact:** Prevents blank screen panics if Wi-Fi fluctuates for 3 seconds.
- **File:** `apps/web/public/manifest.json` & `apps/web/public/sw.js`
- **Priority & Effort:** P2 • ~35 minutes

---

## Pillar 5: Security, Cryptography & SEBI Regulatory Compliance (Items 28–33)

### 28. SHA-256 Merkle Audit Log Chaining
- **Scope:** Chain every trade action, risk override, and emergency kill-switch activation into a cryptographically hashed append-only ledger (`current_hash = SHA256(prev_hash + timestamp + payload)`).
- **Impact:** Provides 100% tamper-evident proof for SEBI regulatory inspections and dispute arbitrations.
- **File:** `packages/db/migrations/006_tamper_evident_audit_ledger.sql`
- **Priority & Effort:** P1 • ~45 minutes

### 29. PAN & Aadhaar AES-256-GCM Deterministic Masking
- **Scope:** Ensure all Indian tax identifiers (PAN, Aadhaar last-4) stored in the database are encrypted at rest using AES-256-GCM, with masked strings (e.g., `ABCDE****F`) returned in all standard API responses.
- **Impact:** Enforces DPDP Act 2023 compliance and SEBI KYC security guidelines.
- **File:** `apps/api/app/routers/kyc.py`
- **Priority & Effort:** P0 • ~30 minutes

### 30. Microsecond Order Timestamp Precision
- **Scope:** Upgrade order and execution event timestamps from standard integer seconds to microsecond precision (`timestamp_us = int(time.time() * 1_000_000)`).
- **Impact:** Required for high-frequency algorithmic audit trail compliance under SEBI circular requirements.
- **File:** `apps/engine/adapters/binary_feed.py`
- **Priority & Effort:** P1 • ~20 minutes

### 31. Strict Content Security Policy (CSP) & Subresource Integrity (SRI)
- **Scope:** Add strict CSP headers and SRI hashes for all external CDNs (Tailwind, Lucide, FontAwesome, Google Fonts) in `citadel.html` and `landing.html`.
- **Impact:** Protects trading terminals from XSS attacks, malicious CDN injections, and rogue script modifications.
- **File:** `citadel.html` & `landing.html`
- **Priority & Effort:** P1 • ~25 minutes

### 32. Zero-Trust Hardware Key (YubiKey / WebAuthn) Staff Clearance
- **Scope:** Implement WebAuthn / FIDO2 authentication challenge for Citadel Super Admin login, replacing the development override (`202699`) in production.
- **Impact:** Protects Citadel HQ control plane against credential theft or session hijacking.
- **File:** `apps/api/app/routers/citadel.py`
- **Priority & Effort:** P1 • ~45 minutes

### 33. Automated 16:05 IST Broker Session Cleanup Cron
- **Scope:** Scheduled cron job at 16:05 IST that revokes active broker access tokens and flushes cached session cookies across all connected accounts.
- **Impact:** Strictly complies with SEBI circular requiring algorithmic trading broker sessions to terminate after market hours.
- **File:** `apps/api/app/middleware/sebi_guards.py`
- **Priority & Effort:** P1 • ~20 minutes

---

## Pillar 6: Commercialization, Billing & GTM Acquisition Funnel (Items 34–39)

### 34. Free Community Trader Tier (1 Live Lot Max Limit)
- **Scope:** Implement tier-based execution gating: Free community accounts get unlimited paper trading + max 1 live lot execution limit, creating a frictionless user onboarding funnel.
- **Impact:** Maximizes top-of-funnel user signups while converting active traders to the ₹2,499 Pro tier once they trade multi-lot setups.
- **File:** `apps/api/app/routers/billing.py`
- **Priority & Effort:** P0 • ~30 minutes

### 35. B2B White-Label RA Client Portal Hub
- **Scope:** Add branding customization endpoints for SEBI Registered Advisors on the ₹7,999/mo Institutional tier (custom logo, domain, disclaimer text).
- **Impact:** Unlocks high-margin recurring B2B SaaS revenue from SEBI RAs managing 100+ clients.
- **File:** `apps/api/app/routers/super_admin.py`
- **Priority & Effort:** P1 • ~1 hour

### 36. 1-Click Section 44AB CA Audit Pack ZIP Exporter
- **Scope:** Endpoint `GET /api/v1/tax/export-ca-pack` bundling ICAI Section 44AB turnover spreadsheet, capital gains CSV, STT proof, and ITR-3 Schedule BP schedules into an encrypted ZIP file.
- **Impact:** Solves the #1 tax compliance headache for Indian F&O traders; powerful marketing hook.
- **File:** `apps/api/app/routers/moats.py`
- **Priority & Effort:** P1 • ~45 minutes

### 37. Razorpay & Stripe Webhook Signature Idempotency Ledger
- **Scope:** Store incoming payment webhook IDs in Redis with 72-hour TTL; reject duplicated subscription payment events to prevent double-charging or duplicate entitlement grants.
- **Impact:** Eliminates billing discrepancies and customer support chargeback disputes.
- **File:** `apps/api/app/routers/billing.py`
- **Priority & Effort:** P0 • ~30 minutes

### 38. Referral & Affiliate Credit Engine
- **Scope:** Referral tracking system where traders receive 20% recurring monthly platform credits for inviting peer traders, with unique referral tracking codes.
- **Impact:** Lowers Customer Acquisition Cost (CAC) to near zero via organic viral loop across trader communities.
- **File:** `apps/api/app/routers/billing.py`
- **Priority & Effort:** P2 • ~45 minutes

### 39. Public TradingView Strategy Parity Benchmark Widget
- **Scope:** Interactive widget on `landing.html` comparing Pine Script execution vs SigmaSpire Whitebox execution (showing exact fill parity and zero bar-magnifier lag).
- **Impact:** Converts skeptical manual traders into systematic automated algorithmic subscribers.
- **File:** `landing.html`
- **Priority & Effort:** P2 • ~40 minutes

---

## Pillar 7: AI Employees, Autonomous Agents & Quant Research (Items 40–45)

### 40. Qlib Factor Backtest Auto-Pruner & Overfitting Guard
- **Scope:** In `apps/citadel_ai/rdagent_qlib_factory.py`, reject evolved alpha factors whose train Sharpe exceeds test Sharpe by $>2.5\times$ (overfitting penalty) or whose Information Coefficient (IC) is $< 0.03$.
- **Impact:** Ensures only statistically robust, generalizable alpha factors are promoted to the production catalog.
- **File:** `apps/citadel_ai/rdagent_qlib_factory.py`
- **Priority & Effort:** P1 • ~35 minutes

### 41. Trading-R1 Prompt Token Caching & Local Ollama Fallback
- **Scope:** Implement prompt prefix caching for DeepSeek Trading-R1 and support seamless fallback to local Ollama (Llama 3 / Qwen) if cloud API rate limits are reached.
- **Impact:** Ensures 100% uptime for autonomous strategy code generation at zero marginal API cost.
- **File:** `apps/citadel_ai/trading_r1_adapter.py`
- **Priority & Effort:** P1 • ~40 minutes

### 42. Kronos RV Realized Volatility Quantization to INT8
- **Scope:** Quantize the Kronos RV forecasting ONNX model to INT8 precision.
- **Impact:** Cuts inference time from 18ms down to 1.8ms on standard CPU cores, eliminating any need for expensive GPU cloud instances.
- **File:** `apps/citadel_ai/kronos_service.py`
- **Priority & Effort:** P2 • ~45 minutes

### 43. Autonomous Morning 08:00 AM Chief of Staff Executive Brief Generator
- **Scope:** Automated scheduled agent that reviews previous day fills, overnight US market futures (GIFT Nifty), and scheduled corporate actions, generating a 30-second bulleted morning brief sent to Telegram.
- **Impact:** Prepares traders for the market open with zero manual preparation.
- **File:** `apps/citadel_ai/chief_of_staff.py`
- **Priority & Effort:** P1 • ~30 minutes

### 44. Synthetic Backtest Survivorship Bias Filter
- **Scope:** Maintain a historical delisted/merged stock database (e.g. DHFL, Yes Bank historical weights) in the backtest universe to prevent survivorship bias in multi-year equity factor testing.
- **Impact:** Yields institutional-grade backtests that accurately reflect historical market reality.
- **File:** `apps/citadel_ai/backtest_universe.py`
- **Priority & Effort:** P2 • ~45 minutes

### 45. Humanizer Voice Enforcement on Autonomous Chatbots
- **Scope:** Integrate Loomia humanizer prompt guidelines on all automated customer satisfaction and trade notification bot messages (stripping AI markers, using direct conversational cadence).
- **Impact:** Keeps all client interactions authentic, crisp, and human.
- **File:** `apps/api/app/routers/interactive_oob_bot.py`
- **Priority & Effort:** P2 • ~20 minutes

---

## Pillar 8: Monorepo Code Quality, Developer Experience & CI/CD (Items 46–50)

### 46. Full Strict Type Annotation Coverage (Mypy Clean)
- **Scope:** Enforce strict type hints (`disallow_untyped_defs = true`) across `apps/api/app/routers/` and `apps/engine/`, fixing any remaining `Any` types.
- **Impact:** Prevents runtime attribute errors and strengthens IDE autocompletion for future contributors.
- **File:** `pyproject.toml`
- **Priority & Effort:** P2 • ~45 minutes

### 47. Automated GitHub Actions CI Test Pipeline
- **Scope:** Create `.github/workflows/ci.yml` running pytest across all test suites, verifying SEBI marketing compliance regexes, and checking TypeScript compilation on every PR.
- **Impact:** Prevents accidental regression breaks from landing in `main`.
- **File:** `.github/workflows/ci.yml`
- **Priority & Effort:** P1 • ~30 minutes

### 48. OpenAPI Specification & Swagger UI Custom Theming
- **Scope:** Style FastAPI Swagger UI (`/docs`) with official SigmaSpire dark-mode brand tokens (`#11100E` background, `#C9A84C` accent) and comprehensive request/response examples.
- **Impact:** Provides an institutional-grade developer portal for third-party quant integration.
- **File:** `apps/api/main.py`
- **Priority & Effort:** P2 • ~25 minutes

### 49. Zero-Warning Frontend ESLint & Prettier Ruleset
- **Scope:** Configure root `.eslintrc.json` and `.prettierrc` for Next.js 15, resolving all unused imports and format inconsistencies across `apps/web/`.
- **Impact:** Ensures consistent code hygiene across all web components.
- **File:** `apps/web/.eslintrc.json`
- **Priority & Effort:** P2 • ~20 minutes

### 50. Unified Production Health Check CLI (`sigmaspire doctor`)
- **Scope:** Create a quick diagnostic CLI command (`python -m apps.cli.doctor`) that checks TimescaleDB connection, Redis latency, broker token validity, clock drift, and Numba JIT warmup status in $<3$ seconds.
- **Impact:** Provides instant 1-command verification before opening market operations every morning.
- **File:** `apps/cli/doctor.py`
- **Priority & Effort:** P0 • ~30 minutes
