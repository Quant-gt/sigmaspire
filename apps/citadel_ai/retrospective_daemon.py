# apps/citadel_ai/retrospective_daemon.py
# 15:35 IST Post-Market Alpha & Execution Retrospective Daemon

from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel


class DailyTradeFillSummary(BaseModel):
    order_id: str
    symbol: str
    side: Literal["BUY", "SELL"]
    lots: int
    touch_price: float
    actual_fill_price: float
    realized_pnl_inr: float
    broker_order_latency_ms: float


class DailyRetrospectiveReport(BaseModel):
    report_id: str
    trading_date_ist: str
    total_trades_executed: int
    gross_realized_pnl_inr: float
    total_stt_and_statutory_inr: float
    net_realized_pnl_inr: float
    icai_section_44ab_turnover_inr: float
    mean_execution_slippage_bps: float
    slippage_anomaly_flagged: bool
    ratchet_events_count: int
    executive_telegram_markdown: str


class PostMarketRetrospectiveDaemon:
    """
    Executes automatically at 15:35 IST (5 minutes after NSE/BSE closing bell).
    Reconciles all daily fills, slippage deviations, statutory taxes, and Section 44AB turnover.
    """

    @staticmethod
    def generate_daily_retrospective(
        fills: List[DailyTradeFillSummary],
        trading_date: Optional[str] = None,
    ) -> DailyRetrospectiveReport:
        dt = trading_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")

        if not fills:
            return DailyRetrospectiveReport(
                report_id=f"RETRO-{dt}-00",
                trading_date_ist=dt,
                total_trades_executed=0,
                gross_realized_pnl_inr=0.0,
                total_stt_and_statutory_inr=0.0,
                net_realized_pnl_inr=0.0,
                icai_section_44ab_turnover_inr=0.0,
                mean_execution_slippage_bps=0.0,
                slippage_anomaly_flagged=False,
                ratchet_events_count=0,
                executive_telegram_markdown=f"📊 *SIGMASPIRE POST-MARKET ({dt})*\n• No active fills recorded today (All gates in observation mode).",
            )

        gross_pnl = sum(f.realized_pnl_inr for f in fills)
        fno_turnover = sum(abs(f.realized_pnl_inr) for f in fills)
        stt_approx = sum(abs(f.actual_fill_price * f.lots * 65 * 0.00125) for f in fills)

        slippages = [
            (abs(f.actual_fill_price - f.touch_price) / max(0.01, f.touch_price)) * 10000.0
            for f in fills
        ]
        mean_slip = float(sum(slippages) / len(slippages))
        anomaly = mean_slip > 15.0  # Slippage > 15 bps triggers anomaly flag

        net_pnl = gross_pnl - stt_approx

        md = (
            f"📊 *SIGMASPIRE POST-MARKET RETROSPECTIVE ({dt})*\n"
            f"• *Gross PnL:* `₹{gross_pnl:+,.2f}`\n"
            f"• *Net PnL (Post-STT):* `₹{net_pnl:+,.2f}`\n"
            f"• *Section 44AB Turnover:* `₹{fno_turnover:,.2f}`\n"
            f"• *Avg Execution Slippage:* `{mean_slip:.2f} bps` ({'⚠️ SLIPPAGE ALERT' if anomaly else '✓ CLEAN'})\n"
            f"• *Trades Executed:* `{len(fills)}`"
        )

        return DailyRetrospectiveReport(
            report_id=f"RETRO-{dt}-{len(fills)}",
            trading_date_ist=dt,
            total_trades_executed=len(fills),
            gross_realized_pnl_inr=round(gross_pnl, 2),
            total_stt_and_statutory_inr=round(stt_approx, 2),
            net_realized_pnl_inr=round(net_pnl, 2),
            icai_section_44ab_turnover_inr=round(fno_turnover, 2),
            mean_execution_slippage_bps=round(mean_slip, 2),
            slippage_anomaly_flagged=anomaly,
            ratchet_events_count=len([f for f in fills if f.realized_pnl_inr > 0]),
            executive_telegram_markdown=md,
        )
