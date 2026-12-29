# apps/api/app/services/paper_executor.py
# Autonomous Paper-Mode Strategy Execution Agent
# Runs signal -> TraderRiskAndBudgetGate sizing -> NormalizedOrderRequest MPP limit -> SQLite paper ledger.
# Strictly PAPER ONLY: never dispatches live broker orders.

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
import sqlite3
from typing import Any, Dict, List, Optional
from zoneinfo import ZoneInfo

from apps.engine.workers.order_router import NormalizedOrderRequest
from apps.engine.workers.risk_budget_gate import (
    BudgetSizingRequest,
    TraderRiskAndBudgetGate,
)

IST = ZoneInfo("Asia/Kolkata")


def is_nse_market_hours(now_ist: Optional[datetime] = None) -> bool:
    now = now_ist or datetime.now(IST)
    if now.weekday() >= 5:
        return False
    mins = now.hour * 60 + now.minute
    return (9 * 60 + 15) <= mins <= (15 * 60 + 25)


class PaperOrderLedger:
    """Persistent SQLite ledger for autonomous paper-mode executions."""

    def __init__(self, conn: sqlite3.Connection):
        self._conn = conn
        with self._conn:
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS paper_orders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    idempotency_key TEXT NOT NULL UNIQUE,
                    symbol TEXT NOT NULL,
                    side TEXT NOT NULL,
                    quantity INTEGER NOT NULL,
                    lots INTEGER NOT NULL,
                    ltp REAL NOT NULL,
                    mpp_limit_price REAL NOT NULL,
                    max_risk_inr REAL NOT NULL,
                    mode TEXT NOT NULL DEFAULT 'PAPER',
                    status TEXT NOT NULL DEFAULT 'FILLED_SIM',
                    created_at_ist TEXT NOT NULL
                )
                """
            )

    def record_order(self, order: Dict[str, Any]) -> None:
        with self._conn:
            self._conn.execute(
                """
                INSERT OR IGNORE INTO paper_orders (
                    idempotency_key, symbol, side, quantity, lots, ltp,
                    mpp_limit_price, max_risk_inr, mode, status, created_at_ist
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order["idempotency_key"],
                    order["symbol"],
                    order["side"],
                    order["quantity"],
                    order["lots"],
                    order["ltp"],
                    order["mpp_limit_price"],
                    order["max_risk_inr"],
                    "PAPER",
                    "FILLED_SIM",
                    order["created_at_ist"],
                ),
            )

    def list_orders(self, limit: int = 20) -> List[Dict[str, Any]]:
        rows = self._conn.execute(
            """
            SELECT idempotency_key, symbol, side, quantity, lots, ltp,
                   mpp_limit_price, max_risk_inr, mode, status, created_at_ist
            FROM paper_orders ORDER BY id DESC LIMIT ?
            """,
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]


async def execute_paper_strategy_cycle(
    ledger: Optional[PaperOrderLedger] = None,
    enforce_market_hours: bool = False,
    symbol: str = "NIFTY26DEC24500CE",
    ltp: Decimal = Decimal("180.00"),
    stop_price: Decimal = Decimal("150.00"),
    account_equity: Decimal = Decimal("1000000.00"),
) -> Dict[str, Any]:
    """
    Executes one autonomous paper-mode strategy cycle:
    1. Optional NSE market-hours guard (09:15-15:25 IST)
    2. Deterministic R-multiple position sizing via TraderRiskAndBudgetGate
    3. SEBI MPP limit price calculation via NormalizedOrderRequest
    4. Persistent paper fill recording (no live broker call)
    """
    now_ist = datetime.now(IST)
    if enforce_market_hours and not is_nse_market_hours(now_ist):
        return {
            "mode": "PAPER",
            "status": "OUTSIDE_MARKET_HOURS",
            "checked_at_ist": now_ist.isoformat(),
        }

    sizing = TraderRiskAndBudgetGate.calculate_position_budget(
        BudgetSizingRequest(
            account_equity=account_equity,
            max_risk_pct_per_trade=Decimal("0.01"),
            entry_price=ltp,
            stop_price=stop_price,
            lot_size=65,
        )
    )
    if sizing.approved_quantity <= 0:
        return {
            "mode": "PAPER",
            "status": "SKIPPED_ZERO_QTY",
            "max_risk_inr": float(sizing.max_risk_capital),
        }

    candle_ts = int(now_ist.timestamp() // 300) * 300
    order_req = NormalizedOrderRequest(
        user_id="paper-autonomous-user",
        deployment_id="dep-paper-nifty-01",
        leg_id="leg-1",
        candle_timestamp=candle_ts,
        exchange_algo_id="PAPER-ALGO-SIM",
        underlying="NIFTY",
        trading_symbol=symbol,
        exchange="NFO",
        side="BUY",
        quantity=sizing.approved_quantity,
        current_ltp=ltp,
    )
    mpp_price = order_req.compute_mpp_limit_price()

    fill = {
        "idempotency_key": order_req.idempotency_key,
        "symbol": order_req.trading_symbol,
        "side": order_req.side,
        "quantity": order_req.quantity,
        "lots": sizing.approved_lots,
        "ltp": float(ltp),
        "mpp_limit_price": float(mpp_price),
        "max_risk_inr": float(sizing.max_risk_capital),
        "mode": "PAPER",
        "status": "FILLED_SIM",
        "created_at_ist": now_ist.isoformat(),
    }
    if ledger is not None:
        ledger.record_order(fill)
    return fill
