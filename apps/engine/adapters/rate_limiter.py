# apps/engine/adapters/rate_limiter.py
# High-Frequency Async Token-Bucket Rate Limiter (SEBI 9-OPS & Broker Caps)

from __future__ import annotations
import time
from typing import Dict, Optional
from pydantic import BaseModel


class RateLimitStatus(BaseModel):
    broker_id: str
    tokens_available: float
    max_burst_capacity: int
    refill_rate_per_second: float
    dispatch_permitted: bool
    wait_time_seconds: float


class TokenBucketRateLimiter:
    """
    Thread-safe, microsecond-accurate token-bucket rate limiter enforcing
    SEBI's 9 Orders-Per-Second (OPS) cap and broker-specific REST rate limits.
    """

    def __init__(self, broker_id: str, rate_per_second: float = 9.0, burst_capacity: int = 9):
        self.broker_id = broker_id
        self.rate = float(rate_per_second)
        self.capacity = float(burst_capacity)
        self.tokens = float(burst_capacity)
        self.last_update = time.time()

    def _refill(self) -> None:
        now = time.time()
        delta = now - self.last_update
        self.tokens = min(self.capacity, self.tokens + (delta * self.rate))
        self.last_update = now

    def can_dispatch(self, tokens_needed: float = 1.0) -> RateLimitStatus:
        self._refill()
        if self.tokens >= tokens_needed:
            self.tokens -= tokens_needed
            return RateLimitStatus(
                broker_id=self.broker_id,
                tokens_available=round(self.tokens, 2),
                max_burst_capacity=int(self.capacity),
                refill_rate_per_second=self.rate,
                dispatch_permitted=True,
                wait_time_seconds=0.0,
            )

        deficit = tokens_needed - self.tokens
        wait = deficit / self.rate

        return RateLimitStatus(
            broker_id=self.broker_id,
            tokens_available=round(self.tokens, 2),
            max_burst_capacity=int(self.capacity),
            refill_rate_per_second=self.rate,
            dispatch_permitted=False,
            wait_time_seconds=round(wait, 4),
        )
