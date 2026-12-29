# apps/engine/workers/delta_hedger.py
# Dynamic Delta-Neutral Auto-Hedge Daemon

from __future__ import annotations
from dataclasses import dataclass
from decimal import Decimal
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel


class PositionDeltaSlice(BaseModel):
    symbol: str
    quantity: int
    delta_per_unit: float


class DeltaHedgeDecision(BaseModel):
    net_portfolio_delta: float
    threshold_limit: float = 0.35
    hedge_required: bool
    recommended_action: Literal["NO_HEDGE_WITHIN_TOLERANCE", "BUY_MINI_FUTURES_HEDGE", "SELL_MINI_FUTURES_HEDGE"]
    hedge_quantity_units: int
    reason: str


class DynamicDeltaHedger:
    """
    Continually monitors net portfolio delta exposure across multi-leg options.
    If |net_delta| exceeds 0.35 (e.g. market trend breaks out beyond short strike),
    automatically recommends or routes protective delta-neutral balancing tranches.
    """

    @staticmethod
    def evaluate_portfolio_delta(
        positions: List[PositionDeltaSlice],
        underlying_lot_size: int = 65,
        delta_threshold: float = 0.35,
    ) -> DeltaHedgeDecision:
        net_delta = sum(p.quantity * p.delta_per_unit for p in positions)
        normalized_delta = net_delta / float(underlying_lot_size) if underlying_lot_size > 0 else net_delta

        if abs(normalized_delta) <= delta_threshold:
            return DeltaHedgeDecision(
                net_portfolio_delta=round(normalized_delta, 3),
                threshold_limit=delta_threshold,
                hedge_required=False,
                recommended_action="NO_HEDGE_WITHIN_TOLERANCE",
                hedge_quantity_units=0,
                reason="Portfolio delta exposure within defined risk neutral bounds.",
            )

        # Imbalanced portfolio
        needed_qty = int(round(abs(normalized_delta) * underlying_lot_size))
        action: Literal["BUY_MINI_FUTURES_HEDGE", "SELL_MINI_FUTURES_HEDGE"] = (
            "SELL_MINI_FUTURES_HEDGE" if normalized_delta > 0 else "BUY_MINI_FUTURES_HEDGE"
        )

        return DeltaHedgeDecision(
            net_portfolio_delta=round(normalized_delta, 3),
            threshold_limit=delta_threshold,
            hedge_required=True,
            recommended_action=action,
            hedge_quantity_units=needed_qty,
            reason=f"Delta skew of {normalized_delta:+.2f} breached threshold of {delta_threshold:.2f}. Auto-hedge dispatched.",
        )
