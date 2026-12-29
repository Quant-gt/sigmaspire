from decimal import Decimal
import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.engine.workers.order_router import (
    SEBICompliantOrderRouter,
    NormalizedOrderRequest,
    ZerodhaKiteAdapter,
)
from apps.engine.adapters.openalgo import OpenAlgoUniversalGatewayAdapter

def sync_runner(coro):
    stack = [coro]
    result = None
    while stack:
        current = stack[-1]
        try:
            val = current.send(result)
            if hasattr(val, '__await__'):
                stack.append(val.__await__())
                result = None
            elif hasattr(val, 'send'):
                stack.append(val)
                result = None
            else:
                result = val
        except StopIteration as e:
            stack.pop()
            result = e.value
    return result

class MockRedis:
    def __init__(self, key_values=None):
        self.kv = key_values or {}

    async def get(self, key):
        return self.kv.get(key)

    async def set(self, key, val, *args, **kwargs):
        self.kv[key] = val
        return True

    async def incr(self, key):
        self.kv[key] = self.kv.get(key, 0) + 1
        return self.kv[key]

    async def expire(self, key, sec):
        return True

class MockAdapter:
    def __init__(self):
        self.placed_orders = []

    async def place_limit_order(self, order, slice_qty, limit_price):
        oid = f"MOCK_ORD_{len(self.placed_orders) + 1}"
        self.placed_orders.append((order.trading_symbol, slice_qty, limit_price))
        return oid

def test_router_adapter_factory():
    print("[1] Testing adapter factory...")
    z_adapter = SEBICompliantOrderRouter.get_adapter("ZERODHA", "CLIENT1", "TOK", "KEY")
    assert isinstance(z_adapter, ZerodhaKiteAdapter)

    shoonya_adapter = SEBICompliantOrderRouter.get_adapter("SHOONYA", "CLIENT2", "TOK", "KEY")
    assert isinstance(shoonya_adapter, OpenAlgoUniversalGatewayAdapter)
    assert shoonya_adapter.broker == "SHOONYA"
    print("[PASS] Adapter Factory Verified.")

def test_router_fingerprint_enforcement():
    print("[2] Testing fingerprint rejection...")
    mock_redis = MockRedis()
    router = SEBICompliantOrderRouter(mock_redis)

    order = NormalizedOrderRequest(
        user_id="usr_99",
        deployment_id="dep_01",
        leg_id="leg_01",
        candle_timestamp=1700000000,
        exchange_algo_id="SEBI_ALGO_99",
        underlying="NIFTY",
        trading_symbol="NIFTY24500CE",
        exchange="NFO",
        side="BUY",
        quantity=65,
        current_ltp=Decimal("120.00"),
        order_fingerprint="INVALID_OR_EXPIRED_FP",
    )

    # 1. Test rejection on missing fingerprint
    mock_adapter = MockAdapter()
    try:
        sync_runner(router.route_order(mock_adapter, "acc_01", order))
        assert False, "Should have raised PermissionError"
    except PermissionError as e:
        assert "Invalid or expired pre-trade fingerprint" in str(e)
        print("[PASS] Fingerprint Rejection Verified.")

    # 2. Test success when fingerprint exists in Redis
    print("[3] Testing valid fingerprint routing...")
    mock_redis.kv[f"sigmaspire:fp:{order.order_fingerprint}"] = b"VALID_FINGERPRINT"

    order_ids = sync_runner(router.route_order(mock_adapter, "acc_01", order))
    assert order_ids == ["MOCK_ORD_1"]
    assert len(mock_adapter.placed_orders) == 1
    assert mock_adapter.placed_orders[0][0] == "NIFTY24500CE"
    assert mock_adapter.placed_orders[0][1] == 65
    print("[PASS] Valid Fingerprint Routed Order Successfully.")

if __name__ == "__main__":
    test_router_adapter_factory()
    test_router_fingerprint_enforcement()
