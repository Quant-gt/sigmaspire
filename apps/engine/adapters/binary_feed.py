# apps/engine/adapters/binary_feed.py
# High-Frequency Zero-Copy Binary Ticker Ingestion Engine
# Implements Zerodha Kite v3 184-Byte & DhanHQ Little-Endian Binary Feed Parsers

from __future__ import annotations
from dataclasses import dataclass
import struct
from typing import Dict, List, Optional, Tuple
import numpy as np


@dataclass(slots=True)
class NormalizedBinaryTick:
    instrument_token: int
    last_traded_price: float
    last_traded_quantity: int
    volume_traded_today: int
    open_price: float
    high_price: float
    low_price: float
    close_price: float
    bid_prices: Tuple[float, ...]  # 5-depth
    bid_quantities: Tuple[int, ...]
    ask_prices: Tuple[float, ...]  # 5-depth
    ask_quantities: Tuple[int, ...]
    open_interest: int


class ZerodhaKiteBinaryParser:
    """
    Parses Kite Connect v3 full binary mode (184 bytes per packet).
    Byte Structure:
      - 0..4: Instrument Token (int32)
      - 4..8: LTP (int32 / 100.0)
      - 8..12: LTQ (int32)
      - 12..16: Volume (int32)
      - 16..20: Open (int32 / 100.0)
      - 20..24: High (int32 / 100.0)
      - 24..28: Low (int32 / 100.0)
      - 28..32: Close (int32 / 100.0)
      - 32..44: Reserved / Timestamp
      - 44..164: 5-Depth Market Depth (10 bids/asks x 12 bytes: qty (int32), px (int32/100), orders (int16), pad (int16))
      - 164..168: Open Interest (int32)
    """

    HEADER_FMT = ">iiiiiiii12x"
    DEPTH_FMT = ">iihh"

    @classmethod
    def parse_184_packet(cls, packet: bytes) -> NormalizedBinaryTick:
        if len(packet) < 168:
            raise ValueError(f"Invalid packet length: {len(packet)} (expected >= 168)")

        token, ltp, ltq, vol, o, h, l, c = struct.unpack_from(cls.HEADER_FMT, packet, 0)

        # Unpack 5 Bids (offset 44) and 5 Asks (offset 104)
        bids_px = []
        bids_qty = []
        for i in range(5):
            qty, px, _, _ = struct.unpack_from(cls.DEPTH_FMT, packet, 44 + (i * 12))
            bids_qty.append(qty)
            bids_px.append(px / 100.0)

        asks_px = []
        asks_qty = []
        for i in range(5):
            qty, px, _, _ = struct.unpack_from(cls.DEPTH_FMT, packet, 104 + (i * 12))
            asks_qty.append(qty)
            asks_px.append(px / 100.0)

        oi = struct.unpack_from(">i", packet, 164)[0] if len(packet) >= 168 else 0

        return NormalizedBinaryTick(
            instrument_token=token,
            last_traded_price=ltp / 100.0,
            last_traded_quantity=ltq,
            volume_traded_today=vol,
            open_price=o / 100.0,
            high_price=h / 100.0,
            low_price=l / 100.0,
            close_price=c / 100.0,
            bid_prices=tuple(bids_px),
            bid_quantities=tuple(bids_qty),
            ask_prices=tuple(asks_px),
            ask_quantities=tuple(asks_qty),
            open_interest=oi,
        )


class DhanHQLittleEndianParser:
    """
    Parses DhanHQ Little-Endian binary depth stream (84 bytes compact depth packet).
    """

    FMT = "<iiiii"

    @classmethod
    def parse_compact_packet(cls, packet: bytes) -> Dict[str, float]:
        if len(packet) < 20:
            raise ValueError("Packet underflow")
        security_id, ltp_paise, ltq, vol, oi = struct.unpack_from(cls.FMT, packet, 0)
        return {
            "security_id": security_id,
            "ltp": ltp_paise / 100.0,
            "ltq": ltq,
            "volume": vol,
            "open_interest": oi,
        }
