# tests/test_execution_worker.py
import sys
import os
sys.path.insert(0, os.path.abspath("."))

from decimal import Decimal
from unittest.mock import MagicMock
from apps.engine.workers.execution_worker import (
    OrderExecutionWorker,
    MockPaperAdapter,
    DISPATCH_STREAM,
    FILLS_STREAM,
    CONSUMER_GROUP,
)
from apps.engine.workers.order_router import NormalizedOrderRequest


def test_paper_adapter_structure():
    adapter = MockPaperAdapter(client_code="PAPER_USER_1")
    assert adapter.client_code == "PAPER_USER_1"
    assert adapter.static_egress_ip == "127.0.0.1"


def test_order_execution_worker_instantiation():
    mock_redis = MagicMock()
    worker = OrderExecutionWorker(redis_client=mock_redis, consumer_name="test_worker_1")
    assert worker.consumer_name == "test_worker_1"
    assert DISPATCH_STREAM == "stream:orders:dispatch"
    assert FILLS_STREAM == "stream:orders:fills"
    assert CONSUMER_GROUP == "engine_workers_group"

    # Test paper adapter caching
    adapter1 = worker._get_broker_adapter("PAPER", {"client_code": "P1"})
    adapter2 = worker._get_broker_adapter("PAPER", {"client_code": "P1"})
    assert adapter1 is adapter2


def test_normalized_order_request_validation():
    order = NormalizedOrderRequest(
        user_id="usr_test_99",
        deployment_id="dep_001",
        leg_id="leg_call_01",
        candle_timestamp=1710000000,
        exchange_algo_id="ALGO_NIFTY_MOMENTUM",
        underlying="NIFTY",
        trading_symbol="NIFTY26NOV24500CE",
        exchange="NFO",
        side="BUY",
        quantity=50,
        current_ltp=Decimal("120.50"),
        mpp_slippage_bps=50,
    )
    assert order.idempotency_key is not None
    assert len(order.idempotency_key) == 32
    limit_px = order.compute_mpp_limit_price()
    assert limit_px == Decimal("121.10")
