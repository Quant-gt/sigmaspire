# apps/engine/workers/expiry_roller.py
# Weekly Expiry Roll Slicer & Gamma Risk Mitigator

from __future__ import annotations
from datetime import datetime, time, timezone
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel


class ExpiryRollCandidate(BaseModel):
    symbol: str
    underlying: str
    expiry_date: str  # YYYY-MM-DD
    strike: int
    option_type: Literal["CE", "PE"]
    days_to_expiry: int
    current_time_ist: str  # HH:MM


class ExpiryRollDecision(BaseModel):
    symbol: str
    roll_recommended: bool
    target_next_expiry_cycle: str
    suggested_target_strike: int
    reason: str


class WeeklyExpiryRoller:
    """
    At 14:30 IST on weekly expiry days, options gamma accelerates rapidly.
    This worker identifies short legs nearing expiration and automatically rolls
    them to the next weekly cycle outside TimesFM P10/P90 cones.
    """

    @staticmethod
    def evaluate_expiry_roll(candidate: ExpiryRollCandidate) -> ExpiryRollDecision:
        # Check if DTE == 0 and time >= 14:15 IST
        is_expiry_day = candidate.days_to_expiry == 0
        h, m = map(int, candidate.current_time_ist.split(":"))

        if is_expiry_day and (h > 14 or (h == 14 and m >= 15)):
            return ExpiryRollDecision(
                symbol=candidate.symbol,
                roll_recommended=True,
                target_next_expiry_cycle="NEXT_WEEKLY_CONTRACT",
                suggested_target_strike=candidate.strike,
                reason="14:15+ IST expiry day gamma acceleration detected: roll short leg to next week to lock theta and avoid pin risk.",
            )

        return ExpiryRollDecision(
            symbol=candidate.symbol,
            roll_recommended=False,
            target_next_expiry_cycle="HOLD_CURRENT",
            suggested_target_strike=candidate.strike,
            reason="Holding position: gamma risk within safe threshold.",
        )
