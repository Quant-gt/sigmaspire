---
name: day-trader
description: Interactive intraday risk budgeting, stop-loss noise filtering, pre-trade plan validation, and 10,000-path Numba Monte Carlo Time Machine simulation for Indian (NSE/BSE) and US markets.
---

# Day Trader Skill (Jakeschincariol/day-trader-skill Port)

This skill provides an interactive execution discipline and quant risk guardrail directly within the SigmaSpire AI Copilot and CLI. It bridges conversational instructions with SigmaSpire's high-performance Numba JIT simulation engine and multi-tenant Redis risk gates.

---

## Available Slash Commands

### 1. `/trader-plan`
Validates pre-trade entry conditions, VWAP alignment, and minimum 1.5 Risk-to-Reward ratio before any order is submitted.

* **Usage**:
  ```text
  /trader-plan symbol=NIFTY bias=BULLISH entry=24500 stop=24450 target=24600 vwap=24480
  ```
* **Checks Enforced**:
  - Directional geometry (`stop < entry < target` for longs; inverted for shorts).
  - VWAP alignment (warns/blocks if taking long trades below intraday VWAP).
  - R:R ratio $\ge$ 1.50.
  - Stop distance $\ge$ 3× live bid-ask spread.

---

### 2. `/trader-budget`
Calculates deterministic R-multiple position sizing based on strict risk capital percentage.

* **Usage**:
  ```text
  /trader-budget equity=1000000 risk_pct=0.01 entry=24500 stop=24450 lot_size=65
  ```
* **Output**:
  - Max risk capital in ₹ (e.g., ₹10,000 on ₹10L equity at 1%).
  - Unit risk in ₹ points (e.g., ₹50.00).
  - Approved lots and exact units (e.g., 3 lots = 195 units for NIFTY).
  - Total notional position exposure.

---

### 3. `/trader-exit`
Enforces the sacred day-trading exit guardrails:
1. **Exit Immunity**: Square-off and exit orders NEVER get blocked by circuit breakers or daily loss limits.
2. **Noise Stop Protection**: Prevents stops from being placed closer than 3× the live bid-ask spread to avoid algorithmic market-maker churn.

* **Usage**:
  ```text
  /trader-exit current_price=24500 stop_price=24495 spread=2.0
  ```

---

### 4. `/timemachine`
Executes a 10,000-path stratified intraday bootstrap Monte Carlo simulation from the current minute up to the 15:15 IST intraday MIS square-off cutoff (09:15–15:15 IST), pulling historical 5-minute `.NS` / `^NSEI` returns from Yahoo Finance (with an offline fallback).

* **Usage**:
  ```text
  /timemachine symbol=NIFTY side=BUY entry=24500 target=24600 stop=24450 spread=1.5
  ```
* **Metrics Returned**:
  - `prob_hit_target_pct`: Probability of reaching target before stop.
  - `prob_hit_stop_pct`: Probability of hitting stop first.
  - `prob_eod_scratch_pct`: Probability of neither being hit (EOD square-off).
  - `expected_r_multiple`: Expected return in R units.
  - `worst_5pct_tail_r`: 95% Value-at-Risk tail drawdown.
  - `gate_recommendation`: `APPROVED_POSITIVE_EDGE`, `BLOCKED_NEGATIVE_EXPECTANCY`, or `BLOCKED_STOP_TOO_TIGHT`.

---

## Python Integration Bridge

The conversational skill is backed by:
- **CLI Bridge**: `apps.cli.day_trader.DayTraderCopilotService`
- **Simulation Engine**: `apps.engine.backtest.time_machine.SigmaSpireTimeMachine`
- **Risk Gate Worker**: `apps.engine.workers.risk_budget_gate.TraderRiskAndBudgetGate`

### Interactive Python Example
```python
from apps.cli.day_trader import DayTraderCopilotService

# 1. Size budget
budget = DayTraderCopilotService.calculate_budget(
    account_equity=1000000,
    entry_price=24500,
    stop_price=24450,
    max_risk_pct=0.01,
    lot_size=65,
)

# 2. Run Time Machine 10,000-path simulation
verdict = DayTraderCopilotService.run_time_machine(
    symbol="NIFTY",
    market="INDIA_NSE",
    side="BUY",
    current_price=24500,
    target_price=24600,
    stop_price=24450,
)
```
