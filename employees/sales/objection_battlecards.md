# Sales Employee: 5 Core Objection Battlecards

**Role:** `SALES_EMPLOYEE` (B2B & Systematic Trader Sales Employee)  
**Target:** Conversion optimization for the 100-persona pipeline  
**Date:** 2026-11-11  

---

### Battlecard 1: Broker Switching & Morning 2FA Friction
* **Prospect:** *"If 08:45 AM TOTP login takes more than 10 seconds or fails, I pass."*
* **Response:** "SigmaSpire runs a headless RFC-6238 TOTP daemon at 08:40 AM IST. Your session is pre-authenticated before you wake up. You never open a browser to log in."
* **Evidence:** Live pyotp ticker on Citadel Tab 00.

### Battlecard 2: Indicator Parity Doubt
* **Prospect:** *"In my old platform, SuperTrend flipped 2 candles later than TradingView."*
* **Response:** "Most platforms use EMA for ATR. TradingView uses Wilder's RMA ($\alpha=1/N$). We built our engine with Wilder's RMA and 09:15:00 IST VWAP reset. We provide a 100% mathematical parity guarantee."
* **Evidence:** Side-by-side indicator verification in `tests/test_indicators_tv.py`.

### Battlecard 3: Profit Sharing Resentment
* **Prospect:** *"I refuse to give 20% of my trading profits to SaaS."*
* **Response:** "SigmaSpire charges a flat monthly fee (₹2,499/mo). We take 0% profit sharing. When you make ₹50,000 or ₹5,00,000 in a month, you keep 100% of it."

### Battlecard 4: Front-Running & Alpha Leaks
* **Prospect:** *"How do I know SigmaSpire staff isn't seeing my secret rules?"*
* **Response:** "Your strategy is encrypted in PostgreSQL behind a Row-Level Security (RLS) Chinese Wall (`sigmaspire_agentops_role`). Every export is watermarked with zero-width cryptographic canary steganography."
* **Evidence:** Citadel Tab 04 forensic watermark decoder.

### Battlecard 5: High Cloud Costs & Complex Hosting
* **Prospect:** *"I don't want to pay ₹10,000/mo for AWS, Vercel, and Supabase."*
* **Response:** "You run SigmaSpire on Oracle Cloud Always Free (₹0 forever) or through a Cloudflare Tunnel. Total server cost to you: ₹0."
