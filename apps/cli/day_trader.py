# apps/cli/day_trader.py
# Day-Trader Copilot Bridge: /trader-plan, /trader-budget, /trader-exit, /timemachine
from __future__ import annotations
from collections import defaultdict
from datetime import datetime, time as dt_time
from decimal import Decimal
import logging
from typing import Any, Dict, List, Literal, Optional
from urllib.parse import quote
from zoneinfo import ZoneInfo
import httpx
import numpy as np
from pydantic import BaseModel, Field

from apps.engine.backtest.time_machine import SigmaSpireTimeMachine, TimeMachineVerdict
from apps.engine.workers.risk_budget_gate import (
    TraderRiskAndBudgetGate,
    BudgetSizingRequest,
    BudgetSizingResult,
)

logger = logging.getLogger("SigmaSpire.DayTrader")

_YAHOO_INDEX_MAP = {
    "NIFTY": "^NSEI",
    "NIFTY50": "^NSEI",
    "NIFTY 50": "^NSEI",
    "BANKNIFTY": "^NSEBANK",
    "BANK NIFTY": "^NSEBANK",
    "NIFTYBANK": "^NSEBANK",
    "SENSEX": "^BSESN",
}


def resolve_yahoo_symbol(symbol: str, market: Literal["INDIA_NSE", "US_EQUITIES"] = "INDIA_NSE") -> str:
    """Resolve a user/broker symbol to Yahoo Finance format (keeping .NS intact)."""
    raw = symbol.strip().upper()
    if raw in _YAHOO_INDEX_MAP:
        return _YAHOO_INDEX_MAP[raw]
    if raw.startswith("^") or raw.endswith(".NS") or raw.endswith(".BO"):
        return raw
    if market == "INDIA_NSE":
        return f"{raw}.NS"
    return raw


def fetch_yahoo_intraday_returns(
    symbol: str,
    market: Literal["INDIA_NSE", "US_EQUITIES"] = "INDIA_NSE",
    lookback_days: int = 30,
    interval: str = "5m",
    nse_cutoff_ist: dt_time = dt_time(15, 15),
    timeout_s: float = 6.0,
) -> Optional[np.ndarray]:
    """
    Fetch historical 5m intraday returns from Yahoo Finance, shaped as
    (n_buckets, n_days) for SigmaSpireTimeMachine.
    For INDIA_NSE, enforces 09:15 to 15:15 IST (MIS square-off cutoff).
    Returns None if the feed is unavailable or has insufficient bars.
    """
    yahoo_sym = resolve_yahoo_symbol(symbol, market)
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{quote(yahoo_sym)}"
        f"?range={lookback_days}d&interval={interval}"
    )
    try:
        resp = httpx.get(
            url,
            timeout=timeout_s,
            headers={"User-Agent": "Mozilla/5.0 SigmaSpire/1.0"},
        )
        if resp.status_code != 200:
            return None
        payload = resp.json()
    except Exception as exc:
        logger.debug("Yahoo intraday fetch failed for %s: %s", yahoo_sym, exc)
        return None

    result = (payload.get("chart") or {}).get("result") or []
    if not result:
        return None

    timestamps = result[0].get("timestamp") or []
    closes = ((result[0].get("indicators") or {}).get("quote") or [{}])[0].get("close") or []
    if len(timestamps) < 10 or len(closes) != len(timestamps):
        return None

    tz = ZoneInfo("Asia/Kolkata") if market == "INDIA_NSE" else ZoneInfo("America/New_York")
    open_t = dt_time(9, 15) if market == "INDIA_NSE" else dt_time(9, 30)
    close_t = nse_cutoff_ist if market == "INDIA_NSE" else dt_time(16, 0)

    by_day: Dict[Any, List[float]] = defaultdict(list)
    for ts, close_px in zip(timestamps, closes):
        if close_px is None or close_px <= 0:
            continue
        dt_local = datetime.fromtimestamp(ts, tz=tz)
        t_local = dt_local.time()
        if open_t <= t_local <= close_t:
            by_day[dt_local.date()].append(float(close_px))

    day_returns: List[np.ndarray] = []
    for _, prices in sorted(by_day.items()):
        if len(prices) < 12:
            continue
        arr = np.asarray(prices, dtype=np.float64)
        rets = np.diff(arr) / arr[:-1]
        day_returns.append(rets)

    if len(day_returns) < 2:
        return None

    min_len = min(len(r) for r in day_returns)
    if min_len < 5:
        return None

    # Shape: (n_buckets, n_historical_days)
    matrix = np.column_stack([r[-min_len:] for r in day_returns])
    return np.ascontiguousarray(matrix, dtype=np.float64)


class TraderPlanChecklist(BaseModel):
    symbol: str
    market: Literal["INDIA_NSE", "US_EQUITIES"]
    bias: Literal["BULLISH", "BEARISH", "NEUTRAL"]
    entry_price: Decimal
    stop_price: Decimal
    target_price: Decimal
    vwap_aligned: bool
    rr_ratio: float
    is_valid_plan: bool
    rejection_reasons: List[str] = Field(default_factory=list)


class DayTraderCopilotService:
    """
    Unified CLI & LLM Copilot bridge exposing Jake Schincariol's day-trader-skill
    backed by SigmaSpire's Numba JIT Time Machine and multi-tenant Risk Budget Gate.
    """

    @staticmethod
    def calculate_budget(
        account_equity: float | Decimal,
        entry_price: float | Decimal,
        stop_price: float | Decimal,
        max_risk_pct: float | Decimal = Decimal("0.01"),
        lot_size: int = 1,
    ) -> BudgetSizingResult:
        """
        Executes `/trader-budget`: Calculates exact risk capital, approved lots, and quantities
        so that hitting stop_price loses at most max_risk_pct of total account equity.
        """
        req = BudgetSizingRequest(
            account_equity=Decimal(str(account_equity)),
            max_risk_pct_per_trade=Decimal(str(max_risk_pct)),
            entry_price=Decimal(str(entry_price)),
            stop_price=Decimal(str(stop_price)),
            lot_size=lot_size,
        )
        return TraderRiskAndBudgetGate.calculate_position_budget(req)

    @staticmethod
    def check_exit_guardrails(
        current_price: float,
        stop_price: float,
        bid_ask_spread: float,
    ) -> Dict[str, Any]:
        """
        Executes `/trader-exit`: Stop distance must be >= 3x live bid-ask spread to prevent noise stops.
        """
        stop_dist = abs(current_price - stop_price)
        min_required_distance = 3.0 * bid_ask_spread
        too_tight = stop_dist < min_required_distance

        return {
            "current_price": current_price,
            "stop_price": stop_price,
            "stop_distance": round(stop_dist, 2),
            "bid_ask_spread": bid_ask_spread,
            "min_required_distance": round(min_required_distance, 2),
            "is_safe": not too_tight,
            "verdict": "STOP_TOO_TIGHT_NOISE_REJECTION" if too_tight else "STOP_DISTANCE_VALID",
            "rule": "Stop distance must be >= 3x bid-ask spread (day-trader-skill sacred exit rule)",
        }

    @staticmethod
    def run_time_machine(
        symbol: str,
        market: Literal["INDIA_NSE", "US_EQUITIES"],
        side: Literal["BUY", "SELL"],
        current_price: float,
        target_price: float,
        stop_price: float,
        bid_ask_spread: float = 1.5,
        historical_returns: Optional[np.ndarray] = None,
        seed: int = 42,
    ) -> TimeMachineVerdict:
        """
        Executes `/timemachine`: 10,000-path Numba JIT stratified bootstrap simulation.
        Evaluates intraday path win rate, expected R-multiple, and tail risk.
        """
        if historical_returns is None:
            historical_returns = fetch_yahoo_intraday_returns(symbol=symbol, market=market)

        if historical_returns is None:
            # Offline/sandbox fallback: 72 x 5m buckets (09:15-15:15 IST) x 20-day matrix
            np.random.seed(seed)
            historical_returns = np.random.normal(0.0003, 0.0025, (72, 20))

        return SigmaSpireTimeMachine.evaluate_intraday_setup(
            symbol=symbol,
            market=market,
            side=side,
            current_price=current_price,
            target_price=target_price,
            stop_price=stop_price,
            bid_ask_spread=bid_ask_spread,
            historical_bucket_returns=historical_returns,
        )

    @staticmethod
    def evaluate_plan(
        symbol: str,
        market: Literal["INDIA_NSE", "US_EQUITIES"],
        bias: Literal["BULLISH", "BEARISH", "NEUTRAL"],
        entry_price: float | Decimal,
        stop_price: float | Decimal,
        target_price: float | Decimal,
        vwap_price: float | Decimal,
        bid_ask_spread: float = 1.0,
    ) -> TraderPlanChecklist:
        """
        Executes `/trader-plan`: Validates pre-trade checklist, R:R >= 1.5,
        VWAP alignment, and stop noise distance.
        """
        entry = Decimal(str(entry_price))
        stop = Decimal(str(stop_price))
        target = Decimal(str(target_price))
        vwap = Decimal(str(vwap_price))

        rejections: List[str] = []

        # 1. Directional Geometry
        if bias == "BULLISH":
            if not (stop < entry < target):
                rejections.append("For BULLISH setups: stop < entry < target is required.")
            if entry < vwap:
                rejections.append("Long entry is below VWAP (counter-trend friction).")
        elif bias == "BEARISH":
            if not (target < entry < stop):
                rejections.append("For BEARISH setups: target < entry < stop is required.")
            if entry > vwap:
                rejections.append("Short entry is above VWAP (counter-trend friction).")
        else:
            rejections.append("Neutral bias has no directional edge. Pick BULLISH or BEARISH.")

        # 2. Risk to Reward Ratio (Must be >= 1.5)
        risk = abs(entry - stop)
        reward = abs(target - entry)
        rr = float(reward / risk) if risk > 0 else 0.0
        if rr < 1.5:
            rejections.append(f"Risk:Reward ratio ({rr:.2f}) is below minimum threshold 1.50.")

        # 3. Stop Distance vs Spread (>= 3x)
        if float(risk) < (3.0 * bid_ask_spread):
            rejections.append(f"Stop distance ({float(risk):.2f}) is tighter than 3x spread ({3 * bid_ask_spread:.2f}).")

        return TraderPlanChecklist(
            symbol=symbol,
            market=market,
            bias=bias,
            entry_price=entry,
            stop_price=stop,
            target_price=target,
            vwap_aligned=(bias == "BULLISH" and entry >= vwap) or (bias == "BEARISH" and entry <= vwap),
            rr_ratio=round(rr, 2),
            is_valid_plan=len(rejections) == 0,
            rejection_reasons=rejections,
        )
