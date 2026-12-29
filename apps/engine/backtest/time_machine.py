from __future__ import annotations
from dataclasses import dataclass
from decimal import Decimal
from typing import Dict, List, Literal, Tuple
import numpy as np
from numba import njit


@njit(cache=True, fastmath=True)
def _bootstrap_intraday_paths_numba(
    historical_bucket_returns: np.ndarray,  # Shape: (n_remaining_buckets, n_historical_days)
    current_price: float,
    target_price: float,
    stop_price: float,
    side_mult: int,                         # +1 for LONG/BUY, -1 for SHORT/SELL
    spread_cost_px: float,                  # Bid-ask spread penalty per share/unit
    n_paths: int = 10000,
    seed: int = 42,
) -> Tuple[float, float, float, float, float, np.ndarray]:
    """
    Runs 10,000 stratified time-of-day intraday bootstrap paths from current minute until market close.
    Preserves intraday volatility U-shape (high vol at open/close, midday lull).
    """
    np.random.seed(seed)
    n_buckets, n_days = historical_bucket_returns.shape

    target_hits = 0
    stop_hits = 0
    eod_exits = 0
    r_multiples = np.empty(n_paths, dtype=np.float64)

    risk_per_unit = abs(current_price - stop_price) + spread_cost_px
    if risk_per_unit <= 1e-6:
        risk_per_unit = current_price * 0.01

    for p in range(n_paths):
        px = current_price
        outcome_recorded = False

        for b in range(n_buckets):
            # Sample a historical day's return for this exact 5-minute time-of-day bucket
            rand_day = np.random.randint(0, n_days)
            ret = historical_bucket_returns[b, rand_day]
            px = px * (1.0 + ret)

            # Check Stop-Loss & Target hits along the intraday path
            if side_mult == 1:  # LONG
                if px <= stop_price:
                    stop_hits += 1
                    r_multiples[p] = -1.0
                    outcome_recorded = True
                    break
                elif px >= target_price:
                    target_hits += 1
                    r_multiples[p] = ((target_price - current_price) - spread_cost_px) / risk_per_unit
                    outcome_recorded = True
                    break
            else:               # SHORT (e.g., Short Option Premium or Intraday Equity Short)
                if px >= stop_price:
                    stop_hits += 1
                    r_multiples[p] = -1.0
                    outcome_recorded = True
                    break
                elif px <= target_price:
                    target_hits += 1
                    r_multiples[p] = ((current_price - target_price) - spread_cost_px) / risk_per_unit
                    outcome_recorded = True
                    break

        if not outcome_recorded:
            eod_exits += 1
            raw_pnl = (px - current_price) * side_mult - spread_cost_px
            r_multiples[p] = raw_pnl / risk_per_unit

    win_prob = (target_hits / n_paths) * 100.0
    loss_prob = (stop_hits / n_paths) * 100.0
    eod_prob = (eod_exits / n_paths) * 100.0
    expected_r = float(np.mean(r_multiples))
    p5_tail_r = float(np.percentile(r_multiples, 5))

    return win_prob, loss_prob, eod_prob, expected_r, p5_tail_r, r_multiples


@dataclass
class TimeMachineVerdict:
    symbol: str
    market: Literal["INDIA_NSE", "US_EQUITIES"]
    simulations_run: int
    prob_hit_target_pct: float
    prob_hit_stop_pct: float
    prob_eod_scratch_pct: float
    expected_r_multiple: float
    worst_5pct_tail_r: float
    spread_warning_triggered: bool
    gate_recommendation: Literal["APPROVED_POSITIVE_EDGE", "BLOCKED_NEGATIVE_EXPECTANCY", "BLOCKED_STOP_TOO_TIGHT"]


class SigmaSpireTimeMachine:
    """
    Ported & Upgraded from Jakeschincariol/day-trader-skill (`timemachine.py` + `trader-exit`):
    1. Rejects setups where Stop-Loss distance is < 3x Bid-Ask Spread (noise-stop protection).
    2. Runs 10,000 time-of-day matched bootstrap paths before allowing order routing.
    """

    @staticmethod
    def evaluate_intraday_setup(
        symbol: str,
        market: Literal["INDIA_NSE", "US_EQUITIES"],
        side: Literal["BUY", "SELL"],
        current_price: float,
        target_price: float,
        stop_price: float,
        bid_ask_spread: float,
        historical_bucket_returns: np.ndarray,
    ) -> TimeMachineVerdict:
        # 1. `/trader-exit` Guardrail: Stop distance must be >= 3x live bid-ask spread
        stop_distance = abs(current_price - stop_price)
        spread_warning = stop_distance < (3.0 * bid_ask_spread)

        side_mult = 1 if side == "BUY" else -1
        win_p, loss_p, eod_p, exp_r, tail_r, _ = _bootstrap_intraday_paths_numba(
            historical_bucket_returns=historical_bucket_returns,
            current_price=current_price,
            target_price=target_price,
            stop_price=stop_price,
            side_mult=side_mult,
            spread_cost_px=bid_ask_spread,
            n_paths=10000,
        )

        if spread_warning:
            verdict = "BLOCKED_STOP_TOO_TIGHT"
        elif exp_r <= 0.15 or win_p < 35.0:
            verdict = "BLOCKED_NEGATIVE_EXPECTANCY"
        else:
            verdict = "APPROVED_POSITIVE_EDGE"

        return TimeMachineVerdict(
            symbol=symbol,
            market=market,
            simulations_run=10000,
            prob_hit_target_pct=round(win_p, 2),
            prob_hit_stop_pct=round(loss_p, 2),
            prob_eod_scratch_pct=round(eod_p, 2),
            expected_r_multiple=round(exp_r, 3),
            worst_5pct_tail_r=round(tail_r, 2),
            spread_warning_triggered=spread_warning,
            gate_recommendation=verdict,
        )
