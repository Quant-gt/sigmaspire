# apps/engine/adapters/strike_normalizer.py
# Indian F&O Strike Step & Exchange Symbol Normalizer

from __future__ import annotations
from typing import Dict, Literal, Optional, Tuple
from pydantic import BaseModel


class NormalizedOptionSymbol(BaseModel):
    underlying: str
    spot_price: float
    atm_strike: int
    strike_interval: int
    offset_strikes: int
    selected_strike: int
    option_type: Literal["CE", "PE"]
    expiry_formatted: str  # e.g., '26NOV' or '24DEC'
    canonical_symbol: str   # e.g., 'NIFTY26NOV24500CE'


class StrikeAndSymbolNormalizer:
    """
    Normalizes spot prices to valid exchange strike boundaries and standard
    NSE/BSE trading symbols across all major index and equity F&O contracts.
    """

    STRIKE_INTERVALS: Dict[str, int] = {
        "NIFTY": 50,
        "BANKNIFTY": 100,
        "FINNIFTY": 50,
        "MIDCPNIFTY": 25,
        "SENSEX": 100,
        "BANKEX": 100,
    }

    DEFAULT_INTERVAL: int = 50

    @classmethod
    def get_strike_interval(cls, underlying: str) -> int:
        return cls.STRIKE_INTERVALS.get(underlying.upper().strip(), cls.DEFAULT_INTERVAL)

    @classmethod
    def find_atm_strike(cls, underlying: str, spot_price: float) -> int:
        interval = cls.get_strike_interval(underlying)
        return int(round(spot_price / interval) * interval)

    @classmethod
    def build_option_symbol(
        cls,
        underlying: str,
        spot_price: float,
        expiry_tag: str,  # e.g., '26NOV'
        option_type: Literal["CE", "PE"],
        strike_offset: int = 0,  # 0 for ATM, +1 for OTM Call / ITM Put, -1 for ITM Call / OTM Put
    ) -> NormalizedOptionSymbol:
        interval = cls.get_strike_interval(underlying)
        atm = cls.find_atm_strike(underlying, spot_price)
        selected_strike = atm + (strike_offset * interval)

        canonical = f"{underlying.upper().strip()}{expiry_tag.upper().strip()}{selected_strike}{option_type}"

        return NormalizedOptionSymbol(
            underlying=underlying.upper().strip(),
            spot_price=round(spot_price, 2),
            atm_strike=atm,
            strike_interval=interval,
            offset_strikes=strike_offset,
            selected_strike=selected_strike,
            option_type=option_type,
            expiry_formatted=expiry_tag.upper().strip(),
            canonical_symbol=canonical,
        )
