# apps/engine/workers/execution_worker.py
# Production Redis Stream Consumer for Algorithmic Order Dispatch
from __future__ import annotations
import asyncio
import json
import logging
import os
import signal
import time
from decimal import Decimal
from typing import Any, Dict, List, Optional
import redis.asyncio as aioredis
from pydantic import ValidationError

from apps.engine.workers.order_router import (
    SEBICompliantOrderRouter,
    NormalizedOrderRequest,
    BrokerAdapter,
)
from apps.engine.adapters import (
    ZerodhaKiteAdapter,
    DhanHQAdapter,
    ICICIBreezeAdapter,
    AngelOneSmartAPIAdapter,
    FyersV3Adapter,
    UpstoxV2Adapter,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] [EngineWorker] %(message)s")
logger = logging.getLogger("SigmaSpire.EngineWorker")

DISPATCH_STREAM = "stream:orders:dispatch"
FILLS_STREAM = "stream:orders:fills"
CONSUMER_GROUP = "engine_workers_group"


class MockPaperAdapter(BrokerAdapter):
    """Zero-risk paper trading adapter conforming strictly to SEBI MPP logic."""
    def __init__(self, client_code: str = "PAPER_DEMO"):
        self.client_code = client_code
        self.access_token = "PAPER_ACCESS_TOKEN"
        self.api_key = "PAPER_API_KEY"
        self.static_egress_ip = "127.0.0.1"
        self.http = None

    async def place_limit_order(
        self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal
    ) -> str:
        logger.info(
            f"[PAPER FILL] {order.side} {slice_qty} {order.trading_symbol} @ INR {limit_price} (Order ID: PAPER_{int(time.time()*1000)})"
        )
        return f"PAPER_{int(time.time()*1000)}_{slice_qty}"

    async def cancel_all_open_orders(self) -> List[str]:
        return ["PAPER_ALL_CANCELLED"]

    async def square_off_all_positions(self) -> List[str]:
        return ["PAPER_ALL_SQUARED_OFF"]


class OrderExecutionWorker:
    """
    Sub-millisecond Redis Stream Consumer:
    1. Consumes NormalizedOrderRequest from 'stream:orders:dispatch'.
    2. Enforces SEBI 9-OPS rate limit, Idempotency, and Freeze Quantity Slicing.
    3. Dispatches slices to the appropriate broker adapter.
    4. Emits fills to 'stream:orders:fills' and commits xack.
    """

    def __init__(
        self,
        redis_client: aioredis.Redis,
        consumer_name: Optional[str] = None,
    ):
        self.redis = redis_client
        self.consumer_name = consumer_name or f"worker_{os.getpid()}_{int(time.time())}"
        self.router = SEBICompliantOrderRouter(redis_client=self.redis)
        self.running = False
        self._adapter_cache: Dict[str, BrokerAdapter] = {}

    async def init_stream_group(self) -> None:
        """Ensures the Redis Stream consumer group exists."""
        try:
            await self.redis.xgroup_create(
                name=DISPATCH_STREAM,
                groupname=CONSUMER_GROUP,
                id="$",
                mkstream=True,
            )
            logger.info(f"Created consumer group '{CONSUMER_GROUP}' on stream '{DISPATCH_STREAM}'")
        except Exception as e:
            if "BUSYGROUP" in str(e):
                logger.info(f"Consumer group '{CONSUMER_GROUP}' already active.")
            else:
                logger.warning(f"Consumer group init notice: {e}")

    def _get_broker_adapter(self, broker: str, credentials: Dict[str, Any]) -> BrokerAdapter:
        cache_key = f"{broker}:{credentials.get('client_code', 'default')}"
        if cache_key in self._adapter_cache:
            return self._adapter_cache[cache_key]

        b_upper = broker.upper()
        if b_upper == "PAPER":
            adapter = MockPaperAdapter(client_code=credentials.get("client_code", "PAPER_001"))
        elif b_upper == "ZERODHA":
            adapter = ZerodhaKiteAdapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        elif b_upper == "DHAN":
            adapter = DhanHQAdapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        elif b_upper == "ICICI_BREEZE":
            adapter = ICICIBreezeAdapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        elif b_upper == "ANGELONE":
            adapter = AngelOneSmartAPIAdapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        elif b_upper == "FYERS":
            adapter = FyersV3Adapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        elif b_upper == "UPSTOX":
            adapter = UpstoxV2Adapter(
                client_code=credentials.get("client_code", ""),
                access_token=credentials.get("access_token", ""),
                api_key=credentials.get("api_key", ""),
                static_egress_ip=credentials.get("static_egress_ip", "127.0.0.1"),
            )
        else:
            adapter = MockPaperAdapter(client_code="PAPER_FALLBACK")

        self._adapter_cache[cache_key] = adapter
        return adapter

    async def process_order_message(self, message_id: str, raw_fields: Dict[bytes, bytes]) -> bool:
        """
        Parses a single message from the dispatch stream and routes through SEBI order router.
        """
        try:
            # Decode redis byte dictionary
            decoded = {
                (k.decode() if isinstance(k, bytes) else k): (v.decode() if isinstance(v, bytes) else v)
                for k, v in raw_fields.items()
            }

            payload_raw = decoded.get("payload")
            if not payload_raw:
                logger.error(f"Message {message_id} missing 'payload' key.")
                await self.redis.xack(DISPATCH_STREAM, CONSUMER_GROUP, message_id)
                return False

            payload_dict = json.loads(payload_raw)
            order = NormalizedOrderRequest.model_validate(payload_dict.get("order"))
            broker = payload_dict.get("broker", "PAPER")
            broker_account_id = payload_dict.get("broker_account_id", f"{broker}_{order.user_id}")
            credentials = payload_dict.get("credentials", {})

            adapter = self._get_broker_adapter(broker=broker, credentials=credentials)

            # Route through SEBI 9-OPS throttler and freeze slicer
            broker_order_ids = await self.router.route_order(
                adapter=adapter,
                broker_account_id=broker_account_id,
                order=order,
            )

            # Emit fill event to stream:orders:fills
            fill_event = {
                "message_id": message_id,
                "user_id": order.user_id,
                "deployment_id": order.deployment_id,
                "leg_id": order.leg_id,
                "trading_symbol": order.trading_symbol,
                "side": order.side,
                "quantity": str(order.quantity),
                "broker": broker,
                "broker_order_ids": json.dumps(broker_order_ids),
                "timestamp": str(int(time.time() * 1000)),
                "status": "DISPATCHED",
            }
            await self.redis.xadd(FILLS_STREAM, fill_event, maxlen=50000, approximate=True)

            # Acknowledge processed message
            await self.redis.xack(DISPATCH_STREAM, CONSUMER_GROUP, message_id)
            logger.info(f"Successfully executed & acked order {message_id} -> {broker_order_ids}")
            return True

        except PermissionError as pe:
            logger.warning(f"Kill Switch blocked order {message_id}: {pe}")
            await self.redis.xack(DISPATCH_STREAM, CONSUMER_GROUP, message_id)
            return False
        except RuntimeError as re:
            logger.warning(f"Idempotency blocked order {message_id}: {re}")
            await self.redis.xack(DISPATCH_STREAM, CONSUMER_GROUP, message_id)
            return False
        except Exception as exc:
            logger.exception(f"Failed processing message {message_id}: {exc}")
            return False

    async def run_loop(self, max_iterations: Optional[int] = None) -> None:
        """
        Runs the continuous Redis stream polling loop.
        """
        await self.init_stream_group()
        self.running = True
        logger.info(f"SigmaSpire Engine Worker listening on '{DISPATCH_STREAM}' [Consumer: {self.consumer_name}]")

        iterations = 0
        while self.running:
            if max_iterations is not None and iterations >= max_iterations:
                break
            iterations += 1

            try:
                # Read new unacknowledged messages
                entries = await self.redis.xreadgroup(
                    groupname=CONSUMER_GROUP,
                    consumername=self.consumer_name,
                    streams={DISPATCH_STREAM: ">"},
                    count=10,
                    block=2000,
                )

                if not entries:
                    continue

                for stream_name, messages in entries:
                    for message_id, raw_fields in messages:
                        m_id_str = message_id.decode() if isinstance(message_id, bytes) else str(message_id)
                        await self.process_order_message(m_id_str, raw_fields)

            except asyncio.CancelledError:
                logger.info("Worker run loop cancelled.")
                break
            except Exception as e:
                logger.error(f"Stream consumer loop error: {e}")
                await asyncio.sleep(1)

        logger.info("Engine Worker shutdown cleanly.")

    def stop(self) -> None:
        self.running = False


async def main():
    redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    logger.info(f"Connecting to Redis at {redis_url}...")
    redis_client = aioredis.from_url(redis_url)

    worker = OrderExecutionWorker(redis_client=redis_client)

    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, worker.stop)
        except NotImplementedError:
            pass  # Windows event loop fallback

    try:
        await worker.run_loop()
    finally:
        await redis_client.aclose()


if __name__ == "__main__":
    asyncio.run(main())
