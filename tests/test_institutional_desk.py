import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest
import asyncio
from decimal import Decimal
from apps.engine.workers.order_router import SEBICompliantOrderRouter, NormalizedOrderRequest, BrokerAdapter
from apps.engine.workers.risk_budget_gate import AlphaDeskCohortManager
from apps.api.app.routers.citadel import (
    execute_smart_flatten,
    get_alpha_cohort_status,
    SmartFlattenRequest,
)

class FakeRedis:
    def __init__(self):
        self.store = {}

    async def get(self, key):
        val = self.store.get(key)
        if isinstance(val, str):
            return val.encode()
        return val

    async def set(self, key, val, **kwargs):
        self.store[key] = val
        return True

    async def incr(self, key):
        val = int(self.store.get(key, 0)) + 1
        self.store[key] = str(val)
        return val

    async def expire(self, key, sec):
        return True


class FakeAdapter(BrokerAdapter):
    def __init__(self, name: str, should_fail: bool = False, order_id: str = "OID_DEFAULT"):
        self.client_code = "CLI_01"
        self.access_token = "ACC_01"
        self.api_key = "KEY_01"
        self.static_egress_ip = "127.0.0.1"
        self.proxy_url = None
        self.http = None
        self.name = name
        self.should_fail = should_fail
        self.order_id = order_id

    async def place_limit_order(self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal) -> str:
        if self.should_fail:
            raise RuntimeError(f"Broker {self.name} HTTP 429: Rate limit exceeded")
        return self.order_id

    async def cancel_all_open_orders(self):
        return [f"CANCEL_{self.name}_01", f"CANCEL_{self.name}_02"]

    async def square_off_all_positions(self):
        return [f"SQUARE_{self.name}_01"]


def run_async(coro):
    import selectors
    selector = selectors.SelectSelector()
    loop = asyncio.SelectorEventLoop(selector)
    try:
        asyncio.set_event_loop(loop)
        return loop.run_until_complete(coro)
    finally:
        loop.close()


def test_failover_routing_matrix():
    async def _test():
        redis = FakeRedis()
        router = SEBICompliantOrderRouter(redis)

        order = NormalizedOrderRequest(
            user_id="inst_user_1",
            deployment_id="dep_001",
            leg_id="leg_001",
            candle_timestamp=1700000000,
            exchange_algo_id="CITADEL_ALGO_1",
            underlying="NIFTY",
            trading_symbol="NIFTY26NOV24000CE",
            exchange="NFO",
            side="BUY",
            quantity=50,
            current_ltp=Decimal("150.00"),
        )

        primary = FakeAdapter("UPSTOX_HFT", should_fail=True)
        secondary = FakeAdapter("ANGEL_ONE_SMARTAPI", should_fail=False, order_id="ANGEL_SUCCESS_OID_999")
        tertiary = FakeAdapter("ZERODHA_KITE", should_fail=False, order_id="ZERODHA_BACKUP_OID_888")

        chain = [
            ("UPSTOX_HFT", primary, "ACC_UPSTOX"),
            ("ANGEL_ONE_SMARTAPI", secondary, "ACC_ANGEL"),
            ("ZERODHA_KITE", tertiary, "ACC_ZERODHA"),
        ]

        result = await router.route_order_with_failover(chain, order, latency_budget_sec=0.100)

        assert result["success"] is True
        assert result["active_broker"] == "ANGEL_ONE_SMARTAPI"
        assert "ANGEL_SUCCESS_OID_999" in result["order_ids"]
        assert len(result["failover_logs"]) >= 1
        assert "Failover from UPSTOX_HFT" in result["failover_logs"][0]

    run_async(_test())


def test_two_stage_smart_flatten():
    async def _test():
        redis = FakeRedis()
        router = SEBICompliantOrderRouter(redis)

        adapter1 = FakeAdapter("UPSTOX")

        # Stage 1: Cancel Pending Orders Only (T+0ms)
        res_stage1 = await router.execute_two_stage_smart_flatten("usr_1", [adapter1], stage="STAGE_1_CANCEL_PENDING")
        assert res_stage1["stage"] == "STAGE_1_CANCEL_PENDING"
        assert res_stage1["status"] == "PENDING_ORDERS_CANCELLED"
        assert res_stage1["positions_flattened"] is False
        assert len(res_stage1["cancelled_orders"]) >= 1

        # Stage 2: Full Emergency Square-Off
        res_stage2 = await router.execute_two_stage_smart_flatten("usr_1", [adapter1], stage="STAGE_2_FULL_FLATTEN")
        assert res_stage2["stage"] == "STAGE_2_FULL_FLATTEN"
        assert res_stage2["status"] == "ALL_POSITIONS_SQUARED_OFF"
        assert res_stage2["positions_flattened"] is True
        assert len(res_stage2["squared_off_orders"]) >= 1

    run_async(_test())


def test_alpha_cohort_capital_graduation():
    async def _test():
        redis = FakeRedis()
        cohort_mgr = AlphaDeskCohortManager(redis)

        # Initial state: Desk has 0 fills -> ₹1 Cr Limit
        status = await cohort_mgr.get_desk_status("DESK_ALPHA_OPT_SELL_1")
        assert status["is_graduated"] is False
        assert status["capital_limit_inr"] == 10000000.0

        # Order within ₹1 Cr succeeds
        ok, msg = await cohort_mgr.validate_order("DESK_ALPHA_OPT_SELL_1", Decimal("8000000.00"))
        assert ok is True

        # Order exceeding ₹1 Cr fails before graduation
        ok, msg = await cohort_mgr.validate_order("DESK_ALPHA_OPT_SELL_1", Decimal("15000000.00"))
        assert ok is False
        assert "exceeds desk limit" in msg

        # Simulate completing 100 fills milestone
        for _ in range(100):
            await cohort_mgr.record_fill("DESK_ALPHA_OPT_SELL_1")

        # Graduated state: Desk now has ₹5 Cr Limit
        grad_status = await cohort_mgr.get_desk_status("DESK_ALPHA_OPT_SELL_1")
        assert grad_status["is_graduated"] is True
        assert grad_status["capital_limit_inr"] == 50000000.0

        # Order up to ₹5 Cr now succeeds
        ok, msg = await cohort_mgr.validate_order("DESK_ALPHA_OPT_SELL_1", Decimal("45000000.00"))
        assert ok is True

    run_async(_test())


def test_citadel_api_smart_flatten_endpoints():
    async def _test():
        # Test Stage 1
        req_stage1 = SmartFlattenRequest(user_id="inst_quant_01", stage="STAGE_1_CANCEL_PENDING")
        res_stage1 = await execute_smart_flatten(req_stage1, user_email="admin@sigmaspire.in")
        assert res_stage1.protocol == "TWO_STAGE_SMART_FLATTEN"
        assert res_stage1.stage == "STAGE_1_CANCEL_PENDING"
        assert res_stage1.positions_flattened is False

        # Test Stage 2
        req_stage2 = SmartFlattenRequest(user_id="inst_quant_01", stage="STAGE_2_FULL_FLATTEN")
        res_stage2 = await execute_smart_flatten(req_stage2, user_email="admin@sigmaspire.in")
        assert res_stage2.protocol == "TWO_STAGE_SMART_FLATTEN"
        assert res_stage2.stage == "STAGE_2_FULL_FLATTEN"
        assert res_stage2.positions_flattened is True

        # Test Alpha Cohort
        cohort_data = await get_alpha_cohort_status(user_email="admin@sigmaspire.in")
        assert cohort_data["cohort_size"] == 5
        assert cohort_data["failover_matrix"]["secondary"] == "ANGEL_ONE_SMARTAPI"
        assert len(cohort_data["active_desks"]) == 5

    run_async(_test())
