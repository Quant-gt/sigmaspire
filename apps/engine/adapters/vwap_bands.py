# apps/engine/adapters/vwap_bands.py
# Anchored Session VWAP & Dynamic Standard Deviation Bands

from __future__ import annotations
import math
from typing import Dict, List, Optional
from pydantic import BaseModel


class VWAPBandSnapshot(BaseModel):
    symbol: str
    last_price: float
    vwap: float
    upper_band_1s: float
    lower_band_1s: float
    upper_band_2s: float
    lower_band_2s: float
    upper_band_3s: float
    lower_band_3s: float
    total_volume_accumulated: int
    session_reset_count: int


class AnchoredSessionVWAPEngine:
    """
    Computes volume-weighted average price and dynamic standard deviation bands
    anchored to 09:15:00 IST exchange opening bell.
    """

    def __init__(self, symbol: str):
        self.symbol = symbol
        self.cum_vol: int = 0
        self.cum_pv: float = 0.0
        self.cum_p2v: float = 0.0  # Sum of (price^2 * volume) for variance
        self.session_count: int = 1

    def reset_session(self) -> None:
        self.cum_vol = 0
        self.cum_pv = 0.0
        self.cum_p2v = 0.0
        self.session_count += 1

    def update_tick(self, price: float, volume: int) -> VWAPBandSnapshot:
        if volume <= 0:
            volume = 1

        self.cum_vol += volume
        self.cum_pv += price * volume
        self.cum_p2v += (price * price) * volume

        vwap = self.cum_pv / self.cum_vol

        # Population Variance = (Sum(P^2 * V) / Total_V) - VWAP^2
        mean_p2 = self.cum_p2v / self.cum_vol
        variance = max(0.0, mean_p2 - (vwap * vwap))
        stdev = math.sqrt(variance)

        return VWAPBandSnapshot(
            symbol=self.symbol,
            last_price=round(price, 2),
            vwap=round(vwap, 2),
            upper_band_1s=round(vwap + 1.0 * stdev, 2),
            lower_band_1s=round(vwap - 1.0 * stdev, 2),
            upper_band_2s=round(vwap + 2.0 * stdev, 2),
            lower_band_2s=round(vwap - 2.0 * stdev, 2),
            upper_band_3s=round(vwap + 3.0 * stdev, 2),
            lower_band_3s=round(vwap - 3.0 * stdev, 2),
            total_volume_accumulated=self.cum_vol,
            session_reset_count=self.session_count,
        )
