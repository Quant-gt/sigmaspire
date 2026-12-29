# apps/engine/workers/contingency_engine.py
from __future__ import annotations
import asyncio
from dataclasses import dataclass, field
from decimal import Decimal
from enum import Enum
from typing import Callable, Awaitable, Dict, List, Optional


class ContingencyType(str, Enum):
    NONE = "NONE"
    OCO = "OCO"  # One-Cancels-Other (Target Limit + Stop-Loss on same leg)
    OTO = "OTO"  # One-Triggers-Other (Entry Fill spawns SL & Target children)
    OUO = "OUO"  # One-Updates-Other (Leg 1 SL moves Leg 2 SL to Entry Cost)


class ContingencyOrderStatus(str, Enum):
    INITIALIZED = "INITIALIZED"
    WORKING = "WORKING"
    FILLED = "FILLED"
    CANCELED = "CANCELED"


@dataclass
class NautilusLinkedOrder:
    client_order_id: str
    deployment_id: str
    leg_id: str
    symbol: str
    side: str
    quantity: int
    entry_fill_price: Decimal
    active_stop_price: Decimal
    active_target_price: Optional[Decimal]
    contingency_type: ContingencyType
    linked_order_ids: List[str] = field(default_factory=list)
    move_peer_sl_to_cost_on_sl: bool = True
    status: ContingencyOrderStatus = ContingencyOrderStatus.WORKING


class NautilusContingencyEngine:
    """Deterministic event-driven contingency engine with async locks and rollback safety."""

    def __init__(
        self,
        modify_broker_sl_callback: Callable[[str, Decimal], Awaitable[None]],
        cancel_broker_order_callback: Callable[[str], Awaitable[None]],
        spawn_child_orders_callback: Optional[
            Callable[[str, Decimal, Optional[Decimal]], Awaitable[None]]
        ] = None,
    ):
        self.orders: Dict[str, NautilusLinkedOrder] = {}
        self._modify_sl = modify_broker_sl_callback
        self._cancel_order = cancel_broker_order_callback
        self._spawn_children = spawn_child_orders_callback
        self._lock = asyncio.Lock()

    def register_multi_leg_straddle_group(self, legs: List[NautilusLinkedOrder]) -> None:
        all_ids = [leg.client_order_id for leg in legs]
        for leg in legs:
            leg.linked_order_ids = [oid for oid in all_ids if oid != leg.client_order_id]
            self.orders[leg.client_order_id] = leg

    async def on_entry_order_filled(
        self, filled_order_id: str, fill_price: Decimal
    ) -> List[str]:
        """OTO Handler: Activate working status and spawn child SL/Target brackets."""
        async with self._lock:
            order = self.orders.get(filled_order_id)
            if not order or order.status != ContingencyOrderStatus.INITIALIZED:
                return []

            order.entry_fill_price = fill_price
            order.status = ContingencyOrderStatus.WORKING
            actions = [f"OTO_ENTRY_ACTIVATED:{filled_order_id}@{fill_price}"]

            if self._spawn_children and (order.active_stop_price or order.active_target_price):
                await self._spawn_children(
                    order.client_order_id,
                    order.active_stop_price,
                    order.active_target_price,
                )
                actions.append(f"OTO_CHILDREN_SPAWNED:{filled_order_id}")

            return actions

    async def on_order_sl_filled(self, filled_order_id: str) -> List[str]:
        """SL Fill Handler: Marks leg FILLED, cancels resting OCO Target, moves peers to cost."""
        async with self._lock:
            order = self.orders.get(filled_order_id)
            if not order or order.status != ContingencyOrderStatus.WORKING:
                return []

            order.status = ContingencyOrderStatus.FILLED
            actions_taken: List[str] = [f"LEG_SL_FILLED:{filled_order_id}"]

            # 1. Cancel resting Target order if OCO exists
            if order.active_target_price is not None:
                target_id = f"{filled_order_id}_TARGET"
                await self._cancel_order(target_id)
                actions_taken.append(f"OCO_CANCELLED_RESTING_TARGET:{target_id}")

            # 2. OUO: Move surviving peer legs to cost with state rollback on error
            if order.move_peer_sl_to_cost_on_sl:
                for peer_id in order.linked_order_ids:
                    peer = self.orders.get(peer_id)
                    if peer and peer.status == ContingencyOrderStatus.WORKING:
                        prev_sl = peer.active_stop_price
                        peer.active_stop_price = peer.entry_fill_price
                        try:
                            await self._modify_sl(peer.client_order_id, peer.entry_fill_price)
                            actions_taken.append(
                                f"OUO_SL_MOVED_TO_COST:{peer.client_order_id}@{peer.entry_fill_price}"
                            )
                        except Exception:
                            peer.active_stop_price = prev_sl
                            raise

            return actions_taken

    async def on_order_target_filled(self, filled_order_id: str) -> List[str]:
        """OCO Target Fill Handler: Marks leg FILLED and cancels resting Stop-Loss."""
        async with self._lock:
            order = self.orders.get(filled_order_id)
            if not order or order.status != ContingencyOrderStatus.WORKING:
                return []

            order.status = ContingencyOrderStatus.FILLED
            sl_id = f"{filled_order_id}_SL"
            await self._cancel_order(sl_id)
            return [f"OCO_CANCELLED_RESTING_SL:{sl_id}"]
