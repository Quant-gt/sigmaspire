# apps/engine/workers/iv_regime.py
# Rolling 252-Day Implied Volatility Rank & Regime Gating Engine

from __future__ import annotations
from typing import List, Literal, Tuple
from pydantic import BaseModel


class IVRegimeGateResult(BaseModel):
    current_iv: float
    iv_52w_low: float
    iv_52w_high: float
    iv_rank: float        # (Current - Low) / (High - Low) * 100
    iv_percentile: float  # Percentage of days in last 252 days with IV < Current
    regime_classification: Literal["LOW_VOLATILITY", "MEDIUM_VOLATILITY", "HIGH_VOLATILITY", "EXTREME_SPIKE"]
    short_premium_permitted: bool
    recommended_strategy_style: Literal["DEBIT_SPREADS_OR_LONG_OPTIONS", "CREDIT_SPREADS", "IRON_CONDOR_STRANGLE", "CALENDAR_OR_RATIO"]
    reason: str


class ImpliedVolatilityRegimeGate:
    """
    Evaluates current IV against 1-year (252-day) historical volatility cone.
    Gating Rule: Short premium (strangles/straddles) requires IV Rank >= 30.
    """

    @classmethod
    def evaluate_regime(
        cls,
        current_iv: float,
        historical_252d_iv_series: List[float],
        min_iv_rank_for_short: float = 30.0,
    ) -> IVRegimeGateResult:
        if not historical_252d_iv_series:
            # Fallback when historical array not supplied
            iv_low = current_iv * 0.70
            iv_high = current_iv * 1.50
            series = [iv_low, current_iv, iv_high]
        else:
            series = historical_252d_iv_series
            iv_low = min(series)
            iv_high = max(series)

        iv_range = max(0.001, iv_high - iv_low)
        iv_rank = ((current_iv - iv_low) / iv_range) * 100.0
        iv_rank = max(0.0, min(100.0, iv_rank))

        # Calculate IV Percentile (days below current)
        days_below = sum(1 for iv in series if iv < current_iv)
        iv_percentile = (days_below / max(1, len(series))) * 100.0

        if iv_rank < 30.0:
            regime = "LOW_VOLATILITY"
            short_allowed = False
            rec_style = "DEBIT_SPREADS_OR_LONG_OPTIONS"
            reason = f"IV Rank ({iv_rank:.1f}%) < {min_iv_rank_for_short}%. Selling premium carries unfavorable risk-reward; use debit spreads."
        elif iv_rank < 60.0:
            regime = "MEDIUM_VOLATILITY"
            short_allowed = True
            rec_style = "CREDIT_SPREADS"
            reason = f"IV Rank ({iv_rank:.1f}%) is moderate. Defined-risk credit spreads recommended."
        elif iv_rank < 85.0:
            regime = "HIGH_VOLATILITY"
            short_allowed = True
            rec_style = "IRON_CONDOR_STRANGLE"
            reason = f"IV Rank ({iv_rank:.1f}%) is elevated. High premium crush potential for iron condors/strangles."
        else:
            regime = "EXTREME_SPIKE"
            short_allowed = True
            rec_style = "CALENDAR_OR_RATIO"
            reason = f"IV Rank ({iv_rank:.1f}%) extreme spike (earnings/election). Watch for sudden binary expansion."

        return IVRegimeGateResult(
            current_iv=round(current_iv, 4),
            iv_52w_low=round(iv_low, 4),
            iv_52w_high=round(iv_high, 4),
            iv_rank=round(iv_rank, 2),
            iv_percentile=round(iv_percentile, 2),
            regime_classification=regime,
            short_premium_permitted=short_allowed,
            recommended_strategy_style=rec_style,
            reason=reason,
        )
