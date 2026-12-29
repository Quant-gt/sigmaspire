# SigmaSpire Comprehensive Master Scope of Improvement Catalog

**Evaluated By:** `markfulton/ai-employees` (8 Autonomous Roles) & `Jakeschincariol/founder-skill` (11 Venture Skills)  
**Target:** SigmaSpire v2.0 Production Monorepo  
**Coverage:** 40 Specific, Ranked Improvements (Zero Omissions: Microstructure, Engine, UI, DB, Broker, Compliance, Commercialization)  
**Date:** 2026-11-11  

---

## 1. Quantitative Core & Execution Microstructure (8 Items)

1. **Zero-Copy Native Binary WebSocket Parser (`WEB_DEV_EMPLOYEE`)**:
   * *Detail:* Replace JSON-based quote parsing with zero-copy C/struct memory unpacking for Zerodha Kite v3 (184-byte binary packet) and DhanHQ (Little-Endian binary stream).
   * *Impact:* Reduces per-tick ingest latency from **1.2ms down to <15 microseconds**.
2. **Weekly Expiry Calendar Roll Slicer (`QUANT_ENGINEER`)**:
   * *Detail:* At 14:30 IST on weekly expiry days, automatically detect near-expiry theta cliff and roll short options to next week's Tuesday/Wednesday cycle with 50bps MPP limit protection.
3. **Dynamic Delta-Neutral Auto-Hedge Daemon (`QUANT_ENGINEER`)**:
   * *Detail:* Continually monitor net portfolio delta across open multi-leg strangles/spreads. If $|\Delta_{\text{net}}| > 0.35$, automatically dispatch mini-futures or deep ITM synthetic hedges.
4. **NSE Freeze Limit Auto-Slicing Chunk Engine (`ENGINE_WORKER`)**:
   * *Detail:* Hardcode exchange freeze limits (1,800 Qty for NIFTY, 900 for BANKNIFTY) into order dispatch; large orders automatically sliced into concurrent non-blocking tranches.
5. **Rolling 252-Day IV Rank & IV Percentile Calculator (`QUANT_ENGINEER`)**:
   * *Detail:* Compute real-time IV Rank against 1-year historical range so options sellers only enter when IV Rank $> 50$, avoiding selling under-priced volatility.
6. **Black-Scholes Greeks Caching Layer (`WEB_DEV_EMPLOYEE`)**:
   * *Detail:* Cache option Greeks (Delta, Gamma, Theta, Vega) in Redis with 250ms TTL; prevent re-evaluating erf/normal CDF on every tick for unchanged price levels.
7. **VWAP Dynamic $\pm 1\sigma, \pm 2\sigma, \pm 3\sigma$ Bands on 1s Candles (`QUANT_ENGINEER`)**:
   * *Detail:* Compute standard deviation bands anchored strictly to 09:15:00 IST exchange open for high-frequency mean-reversion signals.
8. **Realized Fill vs Theoretical Touch Slippage Audit Log (`CHIEF_OF_STAFF`)**:
   * *Detail:* Record exact slippage in basis points on every fill relative to L1 touch at the millisecond of order generation.

---

## 2. Broker Gateway & Connection Resilience (8 Items)

9. **WebSocket Heartbeat Watchdog & Sub-500ms Reconnect (`ENGINE_WORKER`)**:
   * *Detail:* Implement ping/pong keepalive watchdog; if no binary tick packet arrives within 750ms during market hours, automatically rotate WebSocket session without terminating orders.
10. **Multi-Broker Cross-Gateway Failover Routing (`ENGINE_WORKER`)**:
    * *Detail:* If Zerodha Kite Connect returns HTTP 500/503 during market open, instantly re-route identical order tranches through DhanHQ or ICICI Breeze with zero operator input.
11. **Morning 08:35 AM Automated NTP Clock-Sync Daemon (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Query `time.google.com` or `in.pool.ntp.org` at 08:35 AM IST; warn operator if local server clock skew $> 200\text{ms}$ before 08:40 AM TOTP generation.
12. **60-Second Peak Margin Shortfall Polling (`RISK_OFFICER`)**:
    * *Detail:* Periodically poll broker available cash vs used margin; if available margin drops below 15% of peak requirement, trigger warning before broker RMS auto-square-off occurs.
13. **Broker RMS Rejection Error Code Normalizer (`CUSTOMER_SATISFACTION`)**:
    * *Detail:* Parse raw broker error strings into human-readable actionable notices ("Price Out of Circuit Limit", "Insufficient Margin for Leg 2", "API Rate Limit Exceeded").
14. **AsyncIO Multi-Client Dispatch Semaphore (`GTM_ENGINEER`)**:
    * *Detail:* For SEBI RAs broadcasting signals to 50+ client broker accounts, throttle execution using an async token bucket enforcing broker-mandated 9 orders/second limits per API key.
15. **End-of-Day Tradebook CSV/XLSX Automated Reconciler (`CHIEF_OF_STAFF`)**:
    * *Detail:* Ingest official broker tradebook export at 16:30 IST; verify every filled trade against internal database order IDs with discrepancy alerting.
16. **Broker Token Encryption at Rest with Hardware Key (HSM/YubiKey) (`SECOPS`)**:
    * *Detail:* Upgrade AES-256-GCM envelope encryption to optionally require hardware FIDO2 key derivation for production corporate prop accounts.

---

## 3. Database, Hosting & Zero-COGS Cloud Infrastructure (8 Items)

17. **1-Click Zero-COGS Cloud Bootstrap Script (`GTM_ENGINEER` & `FOUNDER_CFO`)**:
    * *Detail:* `scripts/deploy_free_tier.sh` that installs Docker, deploys TimescaleDB + Redis, and starts Cloudflare Tunnel on an Oracle Cloud Always Free VPS in under 3 minutes.
18. **TimescaleDB Chunk Compression Policy for Old Candles (`DBA`)**:
    * *Detail:* Enable automatic TimescaleDB compression on hypertables for candles older than 7 days, cutting disk footprint by up to 85%.
19. **Automated Tick Retention & Downsampling Policy (`DBA`)**:
    * *Detail:* Retain raw 1-second ticks for 90 days; automatically downsample ticks older than 90 days into permanent 1-minute and 5-minute OHLCV candles.
20. **PgBouncer Connection Pooling (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Place PgBouncer in front of TimescaleDB to sustain thousands of concurrent read-queries from client dashboards without connection pool exhaustion.
21. **Automated Encrypted Daily Backup (`SECOPS`)**:
    * *Detail:* Daily pg_dump pipeline encrypted with AES-256 and pushed to zero-cost cloud storage (e.g. Backblaze B2 10GB free tier).
22. **Redis AOF (Append-Only File) Persistence Tuning (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Set `appendfsync everysec` to eliminate in-memory order state loss during unexpected server reboot or power failure.
23. **Systemd Cloudflare Tunnel Watchdog Service (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Wrap `cloudflared` into an automated Linux systemd service with `Restart=always` and `RestartSec=5`.
24. **NGINX Micro-Caching for Public Health & Status Endpoints (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Cache `/health` and `/api/v1/openbb/widgets.json` for 2 seconds in NGINX memory to absorb high-frequency external monitoring probes with 0 CPU impact.

---

## 4. Frontend UI, UX & Desktop Accessibility (8 Items)

25. **PWA (Progressive Web App) Desktop App Manifest (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Add Web App Manifest (`manifest.json`) and service worker to [citadel.html](file:///c:/Users/ssbis/Downloads/SigmaSpire/citadel.html), enabling 1-click desktop installation with native window borders and OS taskbar pinning.
26. **Web Audio API Sound Synthesizer for Critical Events (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Synthesize crisp, low-latency audio tones for:
      * +0.4R Stop-Loss Ratchet locked (soft double chime).
      * F&O Ban rejection (warning buzzer).
      * Prop Desk Emergency Kill Switch triggered (siren alert).
27. **Universal Keyboard Hotkey Map (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Number keys `0`–`5` to switch workspaces, `Spacebar` to toggle Autopilot between Live/Paper/Halt, `Esc` to dismiss modals, and `Ctrl+Alt+K` for instant desk flattening.
28. **Multi-Monitor Pop-Out Windows (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Allow detaching the 3D Volatility Surface, L2 Orderbook Slicer, or Live Position Contingency Table into separate native browser pop-out windows across multiple monitors.
29. **Mobile Touch Gesture Navigation (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Add left/right swipe listeners for iPad and Android tablets, transitioning between the 6 Citadel workspaces smoothly without clicking top buttons.
30. **WebSocket Real-Time Ping Latency Indicator (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Display a live latency pill in the top header (e.g., `1.4 ms • LIVE`) pulsing green (<5ms), amber (5–50ms), or crimson (>50ms).
31. **1-Click High-Resolution PDF/PNG Tearsheet Exporter (`CUSTOMER_SATISFACTION`)**:
    * *Detail:* Export clean, client-ready QuantStats performance tear sheets and tax summaries directly from the browser without third-party print dependencies.
32. **High-Contrast Dark Theme Accessibility Polish (`WEB_DEV_EMPLOYEE`)**:
    * *Detail:* Ensure WCAG AAA contrast ratio compliance for all font colors against dark backgrounds (`#11100E` void and `#181614` stone).

---

## 5. AI Employees, Governance & Commercialization (8 Items)

33. **Post-Market 15:35 IST Automated Alpha Retrospective Agent (`CHIEF_OF_STAFF`)**:
    * *Detail:* Automated daemon at 15:35 IST that computes daily net PnL, slippage vs theoretical, STT paid, and drafts the next morning's 08:00 AM Chief of Staff brief.
34. **Interactive Out-of-Band Telegram / WhatsApp Chatbot (`CUSTOMER_SATISFACTION`)**:
    * *Detail:* Enable two-way bot interaction where traders can text `/status`, `/pnl`, `/sl`, or `/kill` from Telegram/WhatsApp, returning instant authenticated execution receipts.
35. **Free Community Trader Tier (1 Live Lot Max) (`GTM_ENGINEER` & `FOUNDER_BOARD`)**:
    * *Detail:* Free tier with paper trading + 1 live lot execution limit, driving rapid organic top-of-funnel acquisition before upselling to ₹2,499 Pro tier.
36. **B2B White-Label RA Client Portal Hub (`SALES_EMPLOYEE` & `FOUNDER_BOARD`)**:
    * *Detail:* Allow SEBI RAs on the ₹7,999/mo tier to upload their custom logo, custom domain, and disclaimer banners for their investor clients.
37. **Automated Section 44AB CA Audit Pack ZIP Exporter (`CHIEF_OF_STAFF`)**:
    * *Detail:* Single-click export of an ICAI-compliant audit pack with CSV tradebook, capital gains schedules, and ITR-3 Schedule BP turnover documentation ready for chartered accountants.
38. **Humanizer Voice Audit on Automated Notifications (`SEO_AEO_EMPLOYEE`)**:
    * *Detail:* Enforce Loomia / Humanizer rules on all automated WhatsApp/Telegram alerts, ensuring sharp, direct, professional human copy with zero robotic AI tells.
39. **SEBI Audit Trail Cryptographic Chaining (`SECOPS`)**:
    * *Detail:* Hash-chain every order modification, kill-switch trigger, and human approval into a tamper-evident audit ledger compliant with SEBI circular inspection requirements.
40. **Community Whitebox Strategy Marketplace (`GTM_ENGINEER`)**:
    * *Detail:* Allow verified systematic traders to publish verified QuantStats strategy blueprints with read-only performance cards and zero code leaks.
