# apps/engine/workers/freeze_slicer.py
# NSE/BSE Exchange Freeze Limit Chunk Slicer

from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, List, Literal
from pydantic import BaseModel


class OrderSlice(BaseModel):
    slice_index: int
    symbol: str
    side: Literal["BUY", "SELL"]
    slice_quantity: int
    is_final_slice: bool
    remaining_unallocated_qty: int


class ExchangeFreezeSlicer:
    """
    Slices institutional or multi-account orders exceeding exchange-mandated
    freeze limits into sequential, non-blocking concurrent tranches.
    """

    EXCHANGE_FREEZE_LIMITS: Dict[str, int] = {
        "NIFTY": 1800,
        "BANKNIFTY": 900,
        "FINNIFTY": 1800,
        "MIDCPNIFTY": 4200,
        "SENSEX": 1000,
        "BANKEX": 1000,
    }

    DEFAULT_FALLBACK_FREEZE: int = 1800

    @classmethod
    def get_freeze_limit(cls, underlying_or_symbol: str) -> int:
        clean = underlying_or_symbol.upper().strip()
        for key, limit in cls.EXCHANGE_FREEZE_LIMITS.items():
            if clean.startswith(key):
                return limit
        return cls.DEFAULT_FALLBACK_FREEZE

    @classmethod
    def slice_order(
        cls,
        symbol: str,
        side: Literal["BUY", "SELL"],
        total_quantity: int,
        lot_size: int = 65,
    ) -> List[OrderSlice]:
        if total_quantity <= 0:
            return []

        freeze = cls.get_freeze_limit(symbol)

        # Ensure slice quantity is always an exact multiple of lot size
        max_slice_qty = (freeze // lot_size) * lot_size if lot_size > 0 else freeze
        if max_slice_qty <= 0:
            max_slice_qty = freeze

        slices: List[OrderSlice] = []
        rem = total_quantity
        idx = 0

        while rem > 0:
            current_slice = min(rem, max_slice_qty)
            rem -= current_slice
            idx += 1
            slices.append(
                OrderSlice(
                    slice_index=idx,
                    symbol=symbol,
                    side=side,
                    slice_quantity=current_slice,
                    is_final_slice=(rem == 0),
                    remaining_unallocated_qty=rem,
                )
            )

        return slices
