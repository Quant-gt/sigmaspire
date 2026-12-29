# tests/test_contingency_engine.py
import sys
import os
sys.path.insert(0, os.path.abspath("."))

import asyncio
from decimal import Decimal
from unittest.mock import AsyncMock

from apps.engine.workers.contingency_engine import (
    NautilusContingencyEngine,
    NautilusLinkedOrder,
    ContingencyType,
    ContingencyOrderStatus,
)


def create_engine():
    modify_sl = AsyncMock()
    cancel_order = AsyncMock()
    spawn_children = AsyncMock()
    engine = NautilusContingencyEngine(
        modify_broker_sl_callback=modify_sl,
        cancel_broker_order_callback=cancel_order,
        spawn_child_orders_callback=spawn_children,
    )
    return engine, modify_sl, cancel_order, spawn_children


def test_multi_leg_straddle_ouo_sl_to_cost():
    async def _run():
        engine, modify_sl, cancel_order, _ = create_engine()

        leg1 = NautilusLinkedOrder(
            client_order_id="CE_LEG_1",
            deployment_id="DEP_01",
            leg_id="LEG_CE",
            symbol="NIFTY24500CE",
            side="SELL",
            quantity=50,
            entry_fill_price=Decimal("150.00"),
            active_stop_price=Decimal("195.00"),
            active_target_price=Decimal("10.00"),
            contingency_type=ContingencyType.OUO,
        )
        leg2 = NautilusLinkedOrder(
            client_order_id="PE_LEG_1",
            deployment_id="DEP_01",
            leg_id="LEG_PE",
            symbol="NIFTY24500PE",
            side="SELL",
            quantity=50,
            entry_fill_price=Decimal("140.00"),
            active_stop_price=Decimal("182.00"),
            active_target_price=Decimal("10.00"),
            contingency_type=ContingencyType.OUO,
        )

        engine.register_multi_leg_straddle_group([leg1, leg2])

        assert leg1.linked_order_ids == ["PE_LEG_1"]
        assert leg2.linked_order_ids == ["CE_LEG_1"]

        # Trigger SL on Leg 1
        actions = await engine.on_order_sl_filled("CE_LEG_1")

        assert "LEG_SL_FILLED:CE_LEG_1" in actions
        assert "OCO_CANCELLED_RESTING_TARGET:CE_LEG_1_TARGET" in actions
        assert "OUO_SL_MOVED_TO_COST:PE_LEG_1@140.00" in actions

        assert leg1.status == ContingencyOrderStatus.FILLED
        assert leg2.active_stop_price == Decimal("140.00")
        modify_sl.assert_awaited_once_with("PE_LEG_1", Decimal("140.00"))
        cancel_order.assert_awaited_once_with("CE_LEG_1_TARGET")

    asyncio.run(_run())


def test_oco_target_cancels_sl():
    async def _run():
        engine, _, cancel_order, _ = create_engine()

        order = NautilusLinkedOrder(
            client_order_id="LEG_SINGLE",
            deployment_id="DEP_02",
            leg_id="LEG_01",
            symbol="BANKNIFTY52000CE",
            side="BUY",
            quantity=30,
            entry_fill_price=Decimal("200.00"),
            active_stop_price=Decimal("160.00"),
            active_target_price=Decimal("300.00"),
            contingency_type=ContingencyType.OCO,
        )
        engine.orders[order.client_order_id] = order

        actions = await engine.on_order_target_filled("LEG_SINGLE")

        assert actions == ["OCO_CANCELLED_RESTING_SL:LEG_SINGLE_SL"]
        assert order.status == ContingencyOrderStatus.FILLED
        cancel_order.assert_awaited_once_with("LEG_SINGLE_SL")

    asyncio.run(_run())


def test_oto_entry_spawns_children():
    async def _run():
        engine, _, _, spawn_children = create_engine()

        order = NautilusLinkedOrder(
            client_order_id="ENTRY_01",
            deployment_id="DEP_03",
            leg_id="LEG_ENTRY",
            symbol="NIFTY24500CE",
            side="BUY",
            quantity=50,
            entry_fill_price=Decimal("0.00"),
            active_stop_price=Decimal("90.00"),
            active_target_price=Decimal("150.00"),
            contingency_type=ContingencyType.OTO,
            status=ContingencyOrderStatus.INITIALIZED,
        )
        engine.orders[order.client_order_id] = order

        actions = await engine.on_entry_order_filled("ENTRY_01", Decimal("110.00"))

        assert order.status == ContingencyOrderStatus.WORKING
        assert order.entry_fill_price == Decimal("110.00")
        assert "OTO_ENTRY_ACTIVATED:ENTRY_01@110.00" in actions
        assert "OTO_CHILDREN_SPAWNED:ENTRY_01" in actions
        spawn_children.assert_awaited_once_with("ENTRY_01", Decimal("90.00"), Decimal("150.00"))

    asyncio.run(_run())


if __name__ == "__main__":
    test_multi_leg_straddle_ouo_sl_to_cost()
    test_oco_target_cancels_sl()
    test_oto_entry_spawns_children()
    print("ALL CONTINGENCY ENGINE TESTS PASSED")

