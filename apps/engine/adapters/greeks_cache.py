# apps/engine/adapters/greeks_cache.py
# High-Frequency Black-Scholes Greeks In-Memory Caching Engine

from __future__ import annotations
import math
import time
from typing import Dict, Literal, Optional, Tuple
from pydantic import BaseModel


class CachedOptionGreeks(BaseModel):
    symbol: str
    spot_price: float
    strike_price: float
    time_to_expiry_years: float
    implied_volatility: float
    option_type: Literal["CE", "PE"]
    delta: float
    gamma: float
    theta_per_day: float
    vega: float
    computed_at_ms: int


class BlackScholesGreeksEngine:
    """
    Computes Black-Scholes Greeks with in-memory TTL caching (default 250ms).
    Suppresses erf / normal CDF calls when price changes are below 0.05%.
    """

    _CACHE: Dict[str, Tuple[float, float, CachedOptionGreeks]] = {}  # key -> (spot, cached_time_s, greeks)

    @staticmethod
    def _norm_cdf(x: float) -> float:
        return (1.0 + math.erf(x / math.sqrt(2.0))) / 2.0

    @staticmethod
    def _norm_pdf(x: float) -> float:
        return math.exp(-0.5 * x * x) / math.sqrt(2.0 * math.pi)

    @classmethod
    def get_or_calculate_greeks(
        cls,
        symbol: str,
        spot: float,
        strike: float,
        dte_days: float,
        iv: float = 0.15,
        r: float = 0.065,  # 6.5% RBI repo rate
        option_type: Literal["CE", "PE"] = "CE",
        cache_ttl_seconds: float = 0.25,
    ) -> CachedOptionGreeks:
        now = time.time()
        cache_key = f"{symbol}:{option_type}"

        cached = cls._CACHE.get(cache_key)
        if cached:
            prev_spot, prev_time, prev_greeks = cached
            if (now - prev_time) <= cache_ttl_seconds:
                # If spot moved less than 0.05%, return cached greeks
                pct_move = abs(spot - prev_spot) / max(0.01, prev_spot)
                if pct_move < 0.0005:
                    return prev_greeks

        t = max(0.0001, dte_days / 365.25)
        sigma = max(0.01, iv)

        d1 = (math.log(spot / strike) + (r + 0.5 * sigma * sigma) * t) / (sigma * math.sqrt(t))
        d2 = d1 - sigma * math.sqrt(t)

        pdf_d1 = cls._norm_pdf(d1)

        if option_type == "CE":
            delta = cls._norm_cdf(d1)
            theta = -(spot * pdf_d1 * sigma) / (2.0 * math.sqrt(t)) - r * strike * math.exp(-r * t) * cls._norm_cdf(d2)
        else:
            delta = cls._norm_cdf(d1) - 1.0
            theta = -(spot * pdf_d1 * sigma) / (2.0 * math.sqrt(t)) + r * strike * math.exp(-r * t) * cls._norm_cdf(-d2)

        gamma = pdf_d1 / (spot * sigma * math.sqrt(t))
        vega = spot * math.sqrt(t) * pdf_d1 * 0.01  # Per 1% vol change
        theta_day = theta / 365.25

        result = CachedOptionGreeks(
            symbol=symbol,
            spot_price=round(spot, 2),
            strike_price=round(strike, 2),
            time_to_expiry_years=round(t, 4),
            implied_volatility=round(sigma, 4),
            option_type=option_type,
            delta=round(delta, 4),
            gamma=round(gamma, 6),
            theta_per_day=round(theta_day, 4),
            vega=round(vega, 4),
            computed_at_ms=int(now * 1000),
        )

        cls._CACHE[cache_key] = (spot, now, result)
        return result

    @classmethod
    def clear_cache(cls) -> None:
        cls._CACHE.clear()
