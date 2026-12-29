# apps/engine/workers/tick_ingestor.py
# Free Multi-Broker WebSocket Tick Ingestor & Rolling OHLCV Aggregator (Redis Streams)

import asyncio
import json
import logging
import os
import struct
import time
from dataclasses import dataclass
from typing import Any, Dict, List, Optional
import redis.asyncio as redis

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SigmaSpire.TickIngestor")


@dataclass
class Candle:
    symbol: str
    timeframe: str
    timestamp: int
    open: float
    high: float
    low: float
    close: float
    volume: int


def decode_dhan_binary_packet(binary_data: bytes) -> Optional[Dict[str, Any]]:
    """
    Decodes Dhan HQ Binary Feed Packet:
    Header: 8 bytes (Type 1 byte, Length 2 bytes, Exchange 1 byte, SecurityId 4 bytes)
    Payload: LTP (float 4b), Volume (uint 4b)
    """
    if len(binary_data) < 16:
        return None
    try:
        feed_type, length, exchange, sec_id, ltp, volume = struct.unpack(">BHBIfI", binary_data[:16])
        return {
            "symbol": f"DHAN_{sec_id}",
            "securityId": str(sec_id),
            "exchange": "NSE" if exchange == 1 else "BSE",
            "ltp": round(float(ltp), 2),
            "volume": int(volume),
            "timestamp": int(time.time() * 1000),
        }
    except Exception as e:
        logger.debug(f"Failed decoding binary packet: {e}")
        return None


def generate_simulated_nse_ticks(symbol: str = "NIFTY", base_price: float = 24800.0, count: int = 10):
    import random
    current = base_price
    for _ in range(count):
        current += round(random.uniform(-3.0, 3.0), 2)
        yield {
            "symbol": symbol,
            "exchange": "NSE",
            "ltp": round(current, 2),
            "volume": random.randint(100, 2500),
            "timestamp": int(time.time() * 1000),
        }


class TickIngestor:
    """
    Normalizes free broker WebSocket tick feeds (Dhan HQ / AngelOne SmartStream)
    into standardized Redis Streams ('stream:ticks:normalized') and aggregates real-time 1m/3m/5m/15m OHLCV bars.
    """

    def __init__(self, redis_client: Optional[redis.Redis] = None):
        self.r = redis_client or redis.Redis(host="localhost", port=6379, db=0, decode_responses=False)
        self.active_candles: Dict[str, Dict[str, Candle]] = {}
        self.is_running = False

    async def ingest_tick(self, symbol: str, ltp: float, volume: int, timestamp_ms: Optional[int] = None) -> None:
        ts = timestamp_ms or int(time.time() * 1000)

        # 1. Push normalized tick to Redis Stream with capped retention
        tick_data = {
            "symbol": symbol,
            "ltp": str(ltp),
            "volume": str(volume),
            "ts": str(ts),
        }
        try:
            await self.r.xadd("stream:ticks:normalized", tick_data, maxlen=50000, approximate=True)
        except Exception:
            pass  # Non-blocking if redis offline in sandbox mode

        # 2. Update rolling candle bars
        for tf_minutes in (1, 3, 5, 15):
            tf_label = f"{tf_minutes}m"
            bucket_ts = (ts // (tf_minutes * 60 * 1000)) * (tf_minutes * 60 * 1000)
            candle_key = f"{symbol}:{tf_label}"

            current = self.active_candles.get(candle_key)
            if not current or current.timestamp != bucket_ts:
                # Flush completed previous candle to stream
                if current:
                    await self._publish_candle(current)

                # Initialize new candle bucket
                self.active_candles[candle_key] = Candle(
                    symbol=symbol,
                    timeframe=tf_label,
                    timestamp=bucket_ts,
                    open=ltp,
                    high=ltp,
                    low=ltp,
                    close=ltp,
                    volume=volume
                )
            else:
                # Update rolling high/low/close/volume
                current.high = max(current.high, ltp)
                current.low = min(current.low, ltp)
                current.close = ltp
                current.volume += volume

    async def _publish_candle(self, candle: Candle) -> None:
        payload = {
            "symbol": candle.symbol,
            "tf": candle.timeframe,
            "ts": str(candle.timestamp),
            "o": str(candle.open),
            "h": str(candle.high),
            "l": str(candle.low),
            "c": str(candle.close),
            "v": str(candle.volume)
        }
        try:
            await self.r.xadd(f"stream:candles:{candle.timeframe}", payload, maxlen=20000, approximate=True)
        except Exception:
            pass

    def decode_dhan_binary_packet(self, binary_data: bytes) -> Optional[Dict[str, Any]]:
        return decode_dhan_binary_packet(binary_data)

    async def run_live_feed_listener(
        self,
        broker: str = "DHAN",
        client_id: Optional[str] = None,
        access_token: Optional[str] = None,
        symbols: Optional[List[str]] = None,
        max_ticks: Optional[int] = None,
    ) -> None:
        """
        Connects to Dhan / AngelOne free market data websocket or runs autonomous paper simulation.
        """
        self.is_running = True
        symbols = symbols or ["NIFTY", "BANKNIFTY", "RELIANCE"]
        ticks_processed = 0

        logger.info(f"Starting {broker} live market feed listener for {symbols}...")

        # If live credentials available, connect to free Dhan Websocket
        if access_token and client_id:
            try:
                import websockets
                ws_url = f"wss://api-feed.dhan.co?version=2&token={access_token}&clientId={client_id}&authType=2"
                async with websockets.connect(ws_url, ping_interval=20, ping_timeout=10) as ws:
                    logger.info("Connected to Dhan Free Market Data WebSocket.")
                    while self.is_running:
                        msg = await ws.recv()
                        if isinstance(msg, bytes):
                            parsed = self.decode_dhan_binary_packet(msg)
                            if parsed:
                                await self.ingest_tick(parsed["symbol"], parsed["ltp"], parsed["volume"])
                                ticks_processed += 1
                                if max_ticks and ticks_processed >= max_ticks:
                                    break
            except Exception as exc:
                logger.warning(f"Live WebSocket unavailable ({exc}), falling back to real-time simulation.")

        # Real-time simulation fallback for paper trading
        sim_prices = {"NIFTY": 24250.0, "BANKNIFTY": 51200.0, "RELIANCE": 1280.0}
        while self.is_running:
            for s in symbols:
                import random
                delta = random.uniform(-2.5, 2.5)
                sim_prices[s] = round(sim_prices.get(s, 1000.0) + delta, 2)
                vol = random.randint(50, 500)
                await self.ingest_tick(s, sim_prices[s], vol)
                ticks_processed += 1
                if max_ticks and ticks_processed >= max_ticks:
                    self.is_running = False
                    return
            await asyncio.sleep(0.1)

    def stop(self) -> None:
        self.is_running = False
