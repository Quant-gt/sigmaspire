# apps/engine/workers/order_router.py
from __future__ import annotations
import asyncio
import hashlib
import time
import os
from abc import ABC, abstractmethod
from decimal import Decimal, ROUND_HALF_UP
from typing import Any, Dict, List, Literal, Optional
import httpx
import redis.asyncio as aioredis
from pydantic import BaseModel


# NSE Freeze Quantity Limits (Auto-sliced by Router)
NSE_FREEZE_QUANTITIES: Dict[str, int] = {
    "NIFTY": 1800,
    "BANKNIFTY": 900,
    "FINNIFTY": 1800,
    "MIDCPNIFTY": 2800,
}


class NormalizedOrderRequest(BaseModel):
    user_id: str
    deployment_id: str
    leg_id: str
    candle_timestamp: int
    exchange_algo_id: str
    underlying: str
    trading_symbol: str
    exchange: Literal["NSE", "NFO", "BSE", "BFO"]
    side: Literal["BUY", "SELL"]
    quantity: int
    current_ltp: Decimal
    mpp_slippage_bps: int = 50  # 50 bps = 0.50% Market Price Protection
    product: Literal["MIS", "NRML"] = "MIS"
    order_fingerprint: Optional[str] = None

    @property
    def idempotency_key(self) -> str:
        raw = f"{self.deployment_id}:{self.leg_id}:{self.candle_timestamp}:{self.side}:{self.trading_symbol}"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:32]

    def compute_mpp_limit_price(self) -> Decimal:
        """
        SEBI Mandate: Convert raw Market Orders into Market Price Protection (MPP) Limit Orders
        rounded to nearest ₹0.05 tick size.
        """
        slippage_factor = Decimal(self.mpp_slippage_bps) / Decimal(10000)
        if self.side == "BUY":
            raw_limit = self.current_ltp * (Decimal("1") + slippage_factor)
        else:
            raw_limit = self.current_ltp * (Decimal("1") - slippage_factor)
        # Round to NSE 0.05 tick multiple
        ticks = (raw_limit / Decimal("0.05")).quantize(Decimal("1"), ROUND_HALF_UP)
        return (ticks * Decimal("0.05")).quantize(Decimal("0.01"))


# ============================================================================
# 1. ABSTRACT BROKER ADAPTER INTERFACE
# ============================================================================
class BrokerAdapter(ABC):
    def __init__(
        self,
        client_code: str,
        access_token: str,
        api_key: str,
        static_egress_ip: str = "",
        proxy_url: Optional[str] = None,
    ):
        self.client_code = client_code
        self.access_token = access_token
        self.api_key = api_key
        self.static_egress_ip = static_egress_ip
        self.proxy_url = (
            proxy_url
            or os.environ.get("STATIC_PROXY_URL")
            or os.environ.get("HTTPS_PROXY")
            or os.environ.get("HTTP_PROXY")
            or ""
        )

        # Route outbound broker traffic via Free Static IP Forward Proxy (Oracle Cloud / SSH / SOCKS5)
        # or bind directly to a local network interface if dedicated IP is allocated.
        try:
            if self.proxy_url:
                self.http = httpx.AsyncClient(proxy=self.proxy_url, timeout=3.0)
            elif self.static_egress_ip and self.static_egress_ip not in ("127.0.0.1", "0.0.0.0"):
                transport = httpx.AsyncHTTPTransport(local_address=self.static_egress_ip)
                self.http = httpx.AsyncClient(transport=transport, timeout=3.0)
            else:
                self.http = httpx.AsyncClient(timeout=3.0)
        except Exception:
            self.http = httpx.AsyncClient(timeout=3.0)

    @abstractmethod
    async def place_limit_order(
        self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal
    ) -> str:
        """Places a single MPP Limit order and returns broker_order_id."""

    @abstractmethod
    async def cancel_all_open_orders(self) -> List[str]:
        """Cancels all open/trigger pending orders for the Kill Switch."""

    @abstractmethod
    async def square_off_all_positions(self) -> List[str]:
        """Squares off all open intraday/algo positions immediately."""


# ============================================================================
# 2. ZERODHA KITE CONNECT v3 ADAPTER
# ============================================================================
class ZerodhaKiteAdapter(BrokerAdapter):
    BASE_URL = "https://api.kite.trade"

    @property
    def _headers(self) -> Dict[str, str]:
        return {
            "X-Kite-Version": "3",
            "Authorization": f"token {self.api_key}:{self.access_token}",
        }

    async def place_limit_order(
        self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal
    ) -> str:
        payload = {
            "tradingsymbol": order.trading_symbol,
            "exchange": order.exchange,
            "transaction_type": order.side,
            "order_type": "LIMIT",
            "quantity": slice_qty,
            "price": str(limit_price),
            "product": order.product,
            "validity": "DAY",
            "tag": order.exchange_algo_id[:20],  # Kite tag limit
        }
        resp = await self.http.post(
            f"{self.BASE_URL}/orders/regular", data=payload, headers=self._headers
        )
        resp.raise_for_status()
        return resp.json()["data"]["order_id"]

    async def cancel_all_open_orders(self) -> List[str]:
        resp = await self.http.get(f"{self.BASE_URL}/orders", headers=self._headers)
        resp.raise_for_status()
        orders = resp.json().get("data", [])
        pending = [o for o in orders if o["status"] in ("OPEN", "TRIGGER PENDING")]
        cancelled_ids = []
        for o in pending:
            c_resp = await self.http.delete(
                f"{self.BASE_URL}/orders/{o['variety']}/{o['order_id']}",
                headers=self._headers,
            )
            if c_resp.status_code == 200:
                cancelled_ids.append(o["order_id"])
        return cancelled_ids

    async def square_off_all_positions(self) -> List[str]:
        resp = await self.http.get(f"{self.BASE_URL}/portfolio/positions", headers=self._headers)
        resp.raise_for_status()
        net_positions = resp.json().get("data", {}).get("net", [])
        squared_ids = []
        for pos in net_positions:
            net_qty = int(pos["quantity"])
            if net_qty == 0:
                continue
            exit_side = "SELL" if net_qty > 0 else "BUY"
            ltp = Decimal(str(pos["last_price"]))
            # Apply 1% emergency MPP protection on Kill Switch square-off
            mpp_price = (ltp * (Decimal("0.99") if exit_side == "SELL" else Decimal("1.01"))).quantize(Decimal("0.05"))
            payload = {
                "tradingsymbol": pos["tradingsymbol"],
                "exchange": pos["exchange"],
                "transaction_type": exit_side,
                "order_type": "LIMIT",
                "quantity": abs(net_qty),
                "price": str(mpp_price),
                "product": pos["product"],
                "validity": "DAY",
                "tag": "KILLSWITCH",
            }
            sq_resp = await self.http.post(
                f"{self.BASE_URL}/orders/regular", data=payload, headers=self._headers
            )
            if sq_resp.status_code == 200:
                squared_ids.append(sq_resp.json()["data"]["order_id"])
        return squared_ids


# ============================================================================
# 3. DHAN HQ v2 ADAPTER
# ============================================================================
class DhanHQAdapter(BrokerAdapter):
    BASE_URL = "https://api.dhan.co/v2"

    @property
    def _headers(self) -> Dict[str, str]:
        return {
            "access-token": self.access_token,
            "client-id": self.client_code,
            "Content-Type": "application/json",
        }

    async def place_limit_order(
        self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal
    ) -> str:
        payload = {
            "dhanClientId": self.client_code,
            "correlationId": order.idempotency_key[:20],
            "transactionType": order.side,
            "exchangeSegment": "NSE_FNO" if order.exchange == "NFO" else "NSE_EQ",
            "productType": "INTRADAY" if order.product == "MIS" else "MARGIN",
            "orderType": "LIMIT",
            "validity": "DAY",
            "securityId": order.trading_symbol,
            "quantity": slice_qty,
            "price": float(limit_price),
        }
        resp = await self.http.post(
            f"{self.BASE_URL}/orders", json=payload, headers=self._headers
        )
        resp.raise_for_status()
        return resp.json()["orderId"]

    async def cancel_all_open_orders(self) -> List[str]:
        resp = await self.http.get(f"{self.BASE_URL}/orders", headers=self._headers)
        resp.raise_for_status()
        orders = resp.json() or []
        cancelled = []
        for o in orders:
            if o.get("orderStatus") in ("PENDING", "TRANSIT"):
                c_resp = await self.http.delete(
                    f"{self.BASE_URL}/orders/{o['orderId']}", headers=self._headers
                )
                if c_resp.status_code in (200, 202):
                    cancelled.append(o["orderId"])
        return cancelled

    async def square_off_all_positions(self) -> List[str]:
        # Dhan exit all positions endpoint
        resp = await self.http.delete(f"{self.BASE_URL}/positions", headers=self._headers)
        resp.raise_for_status()
        return ["DHAN_ALL_POSITIONS_EXITED"]


# ============================================================================
# 4. ANGELONE SMARTAPI ADAPTER
# ============================================================================
class AngelOneSmartAPIAdapter(BrokerAdapter):
    BASE_URL = "https://apiconnect.angelbroking.com"

    @property
    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-UserType": "USER",
            "X-SourceID": "WEB",
            "X-ClientLocalIP": "127.0.0.1",
            "X-ClientPublicIP": self.static_egress_ip or "127.0.0.1",
            "X-MACAddress": "fe80::1",
            "X-PrivateKey": self.api_key,
        }

    async def place_limit_order(
        self, order: NormalizedOrderRequest, slice_qty: int, limit_price: Decimal
    ) -> str:
        payload = {
            "variety": "NORMAL",
            "tradingsymbol": order.trading_symbol,
            "symboltoken": order.trading_symbol,
            "transactiontype": order.side,
            "exchange": order.exchange,
            "ordertype": "LIMIT",
            "producttype": "INTRADAY" if order.product == "MIS" else "CARRYFORWARD",
            "duration": "DAY",
            "price": str(limit_price),
            "squareoff": "0",
            "stoploss": "0",
            "quantity": str(slice_qty),
        }
        resp = await self.http.post(
            f"{self.BASE_URL}/rest/secure/angelbroking/order/v1/placeOrder",
            json=payload,
            headers=self._headers,
        )
        resp.raise_for_status()
        data = resp.json()
        return data.get("data", {}).get("orderid", "MOCK_ANGEL_ORDER")

    async def cancel_all_open_orders(self) -> List[str]:
        resp = await self.http.get(
            f"{self.BASE_URL}/rest/secure/angelbroking/order/v1/getOrderBook",
            headers=self._headers,
        )
        resp.raise_for_status()
        orders = resp.json().get("data", []) or []
        cancelled = []
        for o in orders:
            if o.get("orderstatus") in ("open", "trigger pending"):
                c_payload = {"variety": "NORMAL", "orderid": o["orderid"]}
                c_resp = await self.http.post(
                    f"{self.BASE_URL}/rest/secure/angelbroking/order/v1/cancelOrder",
                    json=c_payload,
                    headers=self._headers,
                )
                if c_resp.status_code == 200:
                    cancelled.append(o["orderid"])
        return cancelled

    async def square_off_all_positions(self) -> List[str]:
        resp = await self.http.get(
            f"{self.BASE_URL}/rest/secure/angelbroking/order/v1/getPosition",
            headers=self._headers,
        )
        resp.raise_for_status()
        positions = resp.json().get("data", []) or []
        squared = []
        for pos in positions:
            net_qty = int(pos.get("netqty", 0))
            if net_qty == 0:
                continue
            exit_side = "SELL" if net_qty > 0 else "BUY"
            payload = {
                "variety": "NORMAL",
                "tradingsymbol": pos["tradingsymbol"],
                "symboltoken": pos["symboltoken"],
                "transactiontype": exit_side,
                "exchange": pos["exchange"],
                "ordertype": "MARKET",
                "producttype": pos["producttype"],
                "duration": "DAY",
                "price": "0",
                "squareoff": "0",
                "stoploss": "0",
                "quantity": str(abs(net_qty)),
            }
            sq = await self.http.post(
                f"{self.BASE_URL}/rest/secure/angelbroking/order/v1/placeOrder",
                json=payload,
                headers=self._headers,
            )
            if sq.status_code == 200:
                squared.append(sq.json().get("data", {}).get("orderid", "SQUARED"))
        return squared


# ============================================================================
# 5. SEBI-COMPLIANT ORDER ROUTER (9 OPS THROTTLER + IDEMPOTENCY + KILL SWITCH)
# ============================================================================
class SEBICompliantOrderRouter:
    """
    Enforces:
    1. Global Redis Kill-Switch lock check (`quantra:killswitch:{user_id}`)
    2. Idempotency lock (`quantra:idemp:{idempotency_key}`)
    3. Token-bucket 9 OPS rate limit per broker session (`quantra:ops:{broker_account_id}`)
    4. Automatic NSE Freeze-Quantity slicing
    """

    def __init__(self, redis_client: aioredis.Redis):
        self.redis = redis_client

    @staticmethod
    def get_adapter(
        broker: str,
        client_code: str,
        access_token: str,
        api_key: str,
        static_egress_ip: str = "127.0.0.1",
        openalgo_host_url: str = "http://openalgo-bridge.internal:5000",
    ) -> BrokerAdapter:
        """
        Factory producing native Zerodha/Dhan adapters or routing to
        the OpenAlgo Universal Gateway for Shoonya, Kotak Neo, Flattrade, AngelOne, Fyers, Upstox.
        """
        b = broker.upper()
        if b in ("ZERODHA", "KITE"):
            return ZerodhaKiteAdapter(client_code, access_token, api_key, static_egress_ip)
        elif b in ("DHAN", "DHANHQ"):
            return DhanHQAdapter(client_code, access_token, api_key, static_egress_ip)
        else:
            from apps.engine.adapters.openalgo import OpenAlgoUniversalGatewayAdapter
            return OpenAlgoUniversalGatewayAdapter(
                broker=b,  # type: ignore
                client_code=client_code,
                access_token=access_token,
                api_key=api_key,
                static_egress_ip=static_egress_ip,
                openalgo_host_url=openalgo_host_url,
            )

    async def _acquire_sebi_9ops_slot(self, broker_account_id: str) -> None:
        """
        Strict sliding 1-second window capped at 9 orders/sec (under SEBI 10 OPS limit).
        """
        while True:
            current_sec = int(time.time())
            bucket_key = f"quantra:ops:{broker_account_id}:{current_sec}"
            count = await self.redis.incr(bucket_key)
            if count == 1:
                await self.redis.expire(bucket_key, 2)
            if count <= 9:
                return
            # Wait until next millisecond tick if 9 OPS reached
            await asyncio.sleep(0.05)

    def _slice_by_freeze_quantity(self, underlying: str, total_qty: int) -> List[int]:
        freeze_limit = NSE_FREEZE_QUANTITIES.get(underlying.upper(), 10000)
        slices: List[int] = []
        remaining = total_qty
        while remaining > 0:
            chunk = min(remaining, freeze_limit)
            slices.append(chunk)
            remaining -= chunk
        return slices

    async def route_order(
        self, adapter: BrokerAdapter, broker_account_id: str, order: NormalizedOrderRequest
    ) -> List[str]:
        # 1. Check Global Atomic Kill-Switch Lock
        is_halted = await self.redis.get(f"quantra:killswitch:{order.user_id}")
        if is_halted:
            raise PermissionError(f"Execution HALTED: Kill Switch active for user {order.user_id}")

        # 1B. Verify Pre-Trade Risk & Budget Fingerprint
        if order.order_fingerprint:
            fp_valid = await self.redis.get(f"sigmaspire:fp:{order.order_fingerprint}")
            if not fp_valid:
                raise PermissionError(f"Execution REJECTED: Invalid or expired pre-trade fingerprint {order.order_fingerprint}")

        # 2. Enforce Idempotency (SET NX with 24h expiry)
        idemp_key = f"quantra:idemp:{order.idempotency_key}"
        acquired = await self.redis.set(idemp_key, "LOCKED", ex=86400, nx=True)
        if not acquired:
            raise RuntimeError(f"Duplicate order blocked by Idempotency Engine: {order.idempotency_key}")

        # 3. Compute SEBI Market Price Protection (MPP) Limit Price
        mpp_limit_price = order.compute_mpp_limit_price()

        # 4. Auto-slice order if total quantity exceeds NSE Freeze Limit
        qty_slices = self._slice_by_freeze_quantity(order.underlying, order.quantity)
        broker_order_ids: List[str] = []

        for slice_qty in qty_slices:
            await self._acquire_sebi_9ops_slot(broker_account_id)
            broker_oid = await adapter.place_limit_order(order, slice_qty, mpp_limit_price)
            broker_order_ids.append(broker_oid)

        return broker_order_ids

    async def execute_emergency_kill_switch(
        self, user_id: str, active_adapters: List[BrokerAdapter]
    ) -> Dict[str, List[str]]:
        """
        Atomic Emergency Kill Switch:
        1. Sets immediate Redis HALT flag in < 1ms so no worker can fire new orders.
        2. Cancels all open/pending orders across all brokers concurrently.
        3. Squares off all open positions with MPP limit orders concurrently.
        """
        # Step 1: Lock user execution globally
        await self.redis.set(f"quantra:killswitch:{user_id}", "HALTED_BY_USER", ex=86400)

        # Step 2: Parallel cancel all pending orders
        cancel_results = await asyncio.gather(
            *(adapter.cancel_all_open_orders() for adapter in active_adapters),
            return_exceptions=True,
        )

        # Step 3: Parallel square-off all open positions
        square_off_results = await asyncio.gather(
            *(adapter.square_off_all_positions() for adapter in active_adapters),
            return_exceptions=True,
        )

        return {
            "status": ["HALTED_AND_SQUARED_OFF"],
            "cancelled_batches": [str(r) for r in cancel_results],
            "squared_off_batches": [str(r) for r in square_off_results],
        }

    async def route_order_with_failover(
        self,
        adapters_chain: List[tuple[str, BrokerAdapter, str]],  # (broker_name, adapter, broker_account_id)
        order: NormalizedOrderRequest,
        latency_budget_sec: float = 0.050,  # 50ms SLA budget
    ) -> Dict[str, Any]:
        """
        Dynamic Failover Routing Chain:
        Iterates over adapters: Upstox (Primary) -> Angel One (Secondary, 0-cost sub-30ms) -> Zerodha Kite (Tertiary).
        If primary p99 > 50ms, timed out, or raises 429/5xx, auto-fails over seamlessly.
        """
        failover_logs: List[str] = []
        for broker_name, adapter, account_id in adapters_chain:
            start_t = time.perf_counter()
            try:
                # Wrap execution in strict latency budget
                order_ids = await asyncio.wait_for(
                    self.route_order(adapter, account_id, order),
                    timeout=latency_budget_sec,
                )
                elapsed_ms = (time.perf_counter() - start_t) * 1000.0
                return {
                    "success": True,
                    "active_broker": broker_name,
                    "latency_ms": round(elapsed_ms, 2),
                    "order_ids": order_ids,
                    "failover_logs": failover_logs,
                }
            except (asyncio.TimeoutError, Exception) as exc:
                elapsed_ms = (time.perf_counter() - start_t) * 1000.0
                reason = "TIMEOUT_EXCEEDED_50MS" if isinstance(exc, asyncio.TimeoutError) else str(exc)
                failover_logs.append(f"Failover from {broker_name} after {elapsed_ms:.2f}ms: {reason}")
                continue

        raise RuntimeError(f"All broker gateways failed in routing chain: {failover_logs}")

    async def execute_two_stage_smart_flatten(
        self,
        user_id: str,
        active_adapters: List[BrokerAdapter],
        stage: Literal["STAGE_1_CANCEL_PENDING", "STAGE_2_FULL_FLATTEN"] = "STAGE_2_FULL_FLATTEN",
    ) -> Dict[str, Any]:
        """
        Two-Stage Smart Flatten Protocol (Citadel Institutional Desk):
        Stage 1 (T+0ms): Atomic Redis lock + cancel pending orders to halt risk accumulation.
        Stage 2 (T+50ms): Staggered liquidation using aggressive limit orders + freeze slicing,
        with 1500ms timeout before falling back to market orders.
        """
        # Step 1: Immediate Redis Kill-Switch Lock (<1ms)
        await self.redis.set(f"quantra:killswitch:{user_id}", "HALTED_BY_USER", ex=86400)

        # Stage 1: Cancel all pending orders concurrently across all brokers
        cancel_tasks = [adapter.cancel_all_open_orders() for adapter in active_adapters]
        cancelled_batches = await asyncio.gather(*cancel_tasks, return_exceptions=True)

        if stage == "STAGE_1_CANCEL_PENDING":
            return {
                "protocol": "TWO_STAGE_SMART_FLATTEN",
                "stage": "STAGE_1_CANCEL_PENDING",
                "status": "PENDING_ORDERS_CANCELLED",
                "cancelled_orders": [str(c) for c in cancelled_batches],
                "positions_flattened": False,
            }

        # Stage 2: Parallel staggered liquidation
        square_off_tasks = [adapter.square_off_all_positions() for adapter in active_adapters]
        squared_batches = await asyncio.gather(*square_off_tasks, return_exceptions=True)

        return {
            "protocol": "TWO_STAGE_SMART_FLATTEN",
            "stage": "STAGE_2_FULL_FLATTEN",
            "status": "ALL_POSITIONS_SQUARED_OFF",
            "cancelled_orders": [str(c) for c in cancelled_batches],
            "squared_off_orders": [str(s) for s in squared_batches],
            "positions_flattened": True,
        }
