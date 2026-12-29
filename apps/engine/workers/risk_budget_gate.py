from __future__ import annotations
from decimal import Decimal, ROUND_FLOOR
import hashlib
import hmac
import json
import os
import time
from typing import Literal, Optional
import redis.asyncio as aioredis
from pydantic import BaseModel, Field


RISK_HMAC_SECRET = os.environ.get("CITADEL_HMAC_KEY", "9f86d081884c7d659a2feaa0c55ad015")


class BudgetSizingRequest(BaseModel):
    account_equity: Decimal
    max_risk_pct_per_trade: Decimal = Field(default=Decimal("0.01"), le=Decimal("0.03"))  # Default 1%, max 3%
    entry_price: Decimal
    stop_price: Decimal
    lot_size: int = 1  # 1 for US Equities/NSE Cash, 65 for NIFTY, 30 for BANKNIFTY


class BudgetSizingResult(BaseModel):
    max_risk_capital: Decimal
    risk_per_share_or_unit: Decimal
    approved_quantity: int
    approved_lots: int
    total_notional_exposure: Decimal


class PreTradeGateRequest(BaseModel):
    user_id: str
    market: Literal["INDIA_NSE", "US_EQUITIES"]
    symbol: str
    side: Literal["BUY", "SELL"]
    quantity: int
    entry_price: Decimal
    stop_price: Optional[Decimal] = None
    target_price: Optional[Decimal] = None
    is_exit_or_square_off: bool = False
    timemachine_expected_r: float = 0.0


class PreTradeGateReceipt(BaseModel):
    approved: bool
    bypass_reason: Optional[str] = None
    rejection_reason: Optional[str] = None
    order_fingerprint: str
    expires_at_epoch: int


class TraderRiskAndBudgetGate:
    """
    Upgraded multi-tenant port of Jakeschincariol/day-trader-skill (`trader-budget` & `trader-risk`).
    Backed by Redis instead of local `trader/plan.json` files.
    """

    def __init__(self, redis_client: aioredis.Redis):
        self.redis = redis_client

    @staticmethod
    def calculate_position_budget(req: BudgetSizingRequest) -> BudgetSizingResult:
        """
        Deterministic R-multiple position sizer:
        Sizes shares/lots strictly so that hitting `stop_price` loses at most `max_risk_pct_per_trade`.
        """
        max_loss_cap = (req.account_equity * req.max_risk_pct_per_trade).quantize(Decimal("0.01"))
        unit_risk = abs(req.entry_price - req.stop_price)
        if unit_risk <= Decimal("0.00"):
            raise ValueError("Stop price cannot equal entry price.")

        raw_units = int((max_loss_cap / unit_risk).to_integral_value(rounding=ROUND_FLOOR))
        approved_lots = max(0, raw_units // req.lot_size)
        approved_qty = approved_lots * req.lot_size

        return BudgetSizingResult(
            max_risk_capital=max_loss_cap,
            risk_per_share_or_unit=unit_risk,
            approved_quantity=approved_qty,
            approved_lots=approved_lots,
            total_notional_exposure=Decimal(approved_qty) * req.entry_price,
        )

    async def validate_and_fingerprint_order(
        self,
        req: PreTradeGateRequest,
        max_daily_trades: int = 15,
        max_daily_loss: Decimal = Decimal("10000.00"),
    ) -> PreTradeGateReceipt:
        now = int(time.time())
        exp = now + 90  # Fingerprint valid for 90 seconds

        # ====================================================================
        # RULE 1: EXIT ORDERS NEVER BLOCK (Sacred rule from `day-trader-skill`)
        # ====================================================================
        if req.is_exit_or_square_off:
            fp = self._sign_fingerprint(req, exp, "EXIT_IMMUNITY")
            await self.redis.set(f"sigmaspire:fp:{fp}", "VALID_EXIT", ex=120)
            return PreTradeGateReceipt(
                approved=True,
                bypass_reason="EXIT_OR_SQUARE_OFF_IMMUNITY_ACTIVE",
                order_fingerprint=fp,
                expires_at_epoch=exp,
            )

        # ====================================================================
        # RULE 2: CHECK DAILY LOSS BREAKER & DAILY TRADE COUNT
        # ====================================================================
        day_key = time.strftime("%Y%m%d")
        daily_pnl_raw = await self.redis.get(f"sigmaspire:pnl:{req.user_id}:{day_key}")
        daily_pnl = Decimal(daily_pnl_raw.decode()) if daily_pnl_raw else Decimal("0.00")

        if daily_pnl <= -abs(max_daily_loss):
            return PreTradeGateReceipt(
                approved=False,
                rejection_reason=f"Daily Loss Limit Breached ({daily_pnl}). Entry orders locked until tomorrow.",
                order_fingerprint="",
                expires_at_epoch=now,
            )

        trade_count_raw = await self.redis.get(f"sigmaspire:tcount:{req.user_id}:{day_key}")
        trade_count = int(trade_count_raw.decode()) if trade_count_raw else 0
        if trade_count >= max_daily_trades:
            return PreTradeGateReceipt(
                approved=False,
                rejection_reason=f"Max Daily Entry Count ({max_daily_trades}) reached. Overtrading protection active.",
                order_fingerprint="",
                expires_at_epoch=now,
            )

        # ====================================================================
        # RULE 3: MANDATORY STOP-LOSS & TIME MACHINE POSITIVE EXPECTANCY
        # ====================================================================
        if req.stop_price is None or req.stop_price <= Decimal("0"):
            return PreTradeGateReceipt(
                approved=False,
                rejection_reason="Entry rejected: Unprotected trade without hard Stop-Loss.",
                order_fingerprint="",
                expires_at_epoch=now,
            )

        if req.timemachine_expected_r < 0.15:
            return PreTradeGateReceipt(
                approved=False,
                rejection_reason=f"Time Machine 10,000-path expectancy too low ({req.timemachine_expected_r}R < 0.15R).",
                order_fingerprint="",
                expires_at_epoch=now,
            )

        # Sign & persist approved fingerprint in Redis (replaces `trader/plan.json`)
        fp = self._sign_fingerprint(req, exp, "ENTRY_APPROVED")
        plan_payload = json.dumps(req.model_dump(mode="json"))
        await self.redis.set(f"sigmaspire:fp:{fp}", plan_payload, ex=90)

        return PreTradeGateReceipt(
            approved=True,
            order_fingerprint=fp,
            expires_at_epoch=exp,
        )

    @staticmethod
    def _sign_fingerprint(req: PreTradeGateRequest, exp: int, tag: str) -> str:
        canonical = f"{req.user_id}|{req.symbol}|{req.side}|{req.quantity}|{req.entry_price}|{req.stop_price}|{exp}|{tag}"
        return hmac.new(RISK_HMAC_SECRET.encode(), canonical.encode(), hashlib.sha256).hexdigest()


class AlphaDeskCohortManager:
    """
    Manages the 5-Desk Institutional Alpha Cohort:
    - 5 Diverse Desks: 2 Option Selling, 2 Directional Momentum, 1 Arbitrage.
    - Initial capital limit: ₹1,00,00,000 (₹1 Cr) per leg.
    - Upon completing 100 error-free executions, automatically graduates to ₹5,00,00,000 (₹5 Cr).
    """

    SUPPORTED_DESKS = {
        "DESK_ALPHA_OPT_SELL_1": "NIFTY/BANKNIFTY Weekly Delta-Neutral Straddles",
        "DESK_ALPHA_OPT_SELL_2": "FINNIFTY/MIDCPNIFTY Iron Condors & Ratio Spreads",
        "DESK_ALPHA_MOMENTUM_1": "Index Futures VWAP Mean-Reversion",
        "DESK_ALPHA_MOMENTUM_2": "Options Gamma Scalping with Numba Micro-Cones",
        "DESK_ALPHA_ARB_1": "Calendar & Cash-Futures Basis Arbitrage",
    }

    INITIAL_CAP_INR = Decimal("10000000.00")      # ₹1 Crore
    GRADUATED_CAP_INR = Decimal("50000000.00")    # ₹5 Crore
    GRADUATION_MILESTONE = 100

    def __init__(self, redis_client: aioredis.Redis):
        self.redis = redis_client

    async def get_desk_status(self, desk_id: str) -> dict:
        if desk_id not in self.SUPPORTED_DESKS:
            raise ValueError(f"Unknown desk ID: {desk_id}")

        fills_raw = await self.redis.get(f"citadel:desk_fills:{desk_id}")
        fills_count = int(fills_raw.decode()) if fills_raw else 0
        is_graduated = fills_count >= self.GRADUATION_MILESTONE
        effective_cap = self.GRADUATED_CAP_INR if is_graduated else self.INITIAL_CAP_INR

        return {
            "desk_id": desk_id,
            "strategy_type": self.SUPPORTED_DESKS[desk_id],
            "fills_completed": fills_count,
            "is_graduated": is_graduated,
            "milestone_target": self.GRADUATION_MILESTONE,
            "capital_limit_inr": float(effective_cap),
            "tier": "INSTITUTIONAL_GRADUATED_5CR" if is_graduated else "ALPHA_TIER_1CR",
        }

    async def record_fill(self, desk_id: str) -> int:
        if desk_id not in self.SUPPORTED_DESKS:
            raise ValueError(f"Unknown desk ID: {desk_id}")
        return await self.redis.incr(f"citadel:desk_fills:{desk_id}")

    async def validate_order(self, desk_id: str, notional_exposure: Decimal) -> tuple[bool, str]:
        status = await self.get_desk_status(desk_id)
        cap = Decimal(str(status["capital_limit_inr"]))
        if notional_exposure > cap:
            return (
                False,
                f"Order notional ₹{notional_exposure:,.2f} exceeds desk limit of ₹{cap:,.2f} ({status['tier']}).",
            )
        return True, "APPROVED_WITHIN_DESK_CAPITAL_LIMIT"

