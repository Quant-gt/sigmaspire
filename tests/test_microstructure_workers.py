# tests/test_microstructure_workers.py
# High-Frequency Microstructure, Binary Parser, Delta-Hedger, & OOB Bot Test Suite

import struct
import pytest

from apps.engine.adapters.binary_feed import (
    ZerodhaKiteBinaryParser,
    DhanHQLittleEndianParser,
    NormalizedBinaryTick,
)
from apps.engine.workers.delta_hedger import (
    DynamicDeltaHedger,
    PositionDeltaSlice,
    DeltaHedgeDecision,
)
from apps.engine.workers.expiry_roller import (
    WeeklyExpiryRoller,
    ExpiryRollCandidate,
    ExpiryRollDecision,
)
from apps.citadel_ai.retrospective_daemon import (
    PostMarketRetrospectiveDaemon,
    DailyTradeFillSummary,
    DailyRetrospectiveReport,
)
from apps.api.app.routers.interactive_oob_bot import (
    InteractiveTelegramBotHandler,
    TELEGRAM_BOT_SECRET,
)


def test_zerodha_kite_184_packet_parser():
    # Build a synthetic 184-byte Kite packet
    # Header: token (4), ltp (4), ltq (4), vol (4), o (4), h (4), l (4), c (4), reserved (12)
    header = struct.pack(
        ">iiiiiiii12x",
        256265,        # Token: NIFTY 50
        2455050,       # LTP: 24550.50 (in paise)
        50,            # LTQ
        1450000,       # Vol
        2440000,       # Open
        2460000,       # High
        2438000,       # Low
        2445000,       # Close
    )

    # 5 bids: qty, px, orders, pad
    bids = b"".join(
        struct.pack(">iihh", 500 * (i + 1), (2455000 - i * 50), 10, 0)
        for i in range(5)
    )

    # 5 asks: qty, px, orders, pad
    asks = b"".join(
        struct.pack(">iihh", 450 * (i + 1), (2455100 + i * 50), 8, 0)
        for i in range(5)
    )

    # OI + padding to 184 bytes
    oi_and_pad = struct.pack(">i16x", 12500000)

    packet = header + bids + asks + oi_and_pad
    assert len(packet) == 184

    tick = ZerodhaKiteBinaryParser.parse_184_packet(packet)
    assert isinstance(tick, NormalizedBinaryTick)
    assert tick.instrument_token == 256265
    assert tick.last_traded_price == 24550.50
    assert tick.open_interest == 12500000
    assert len(tick.bid_prices) == 5
    assert len(tick.ask_prices) == 5
    assert tick.bid_prices[0] == 24550.00
    assert tick.ask_prices[0] == 24551.00


def test_dhanhq_little_endian_parser():
    # 20-byte packet: security_id (4), ltp (4), ltq (4), vol (4), oi (4)
    packet = struct.pack("<iiiii", 1333, 2450075, 100, 500000, 850000)
    result = DhanHQLittleEndianParser.parse_compact_packet(packet)

    assert result["security_id"] == 1333
    assert result["ltp"] == 24500.75
    assert result["ltq"] == 100
    assert result["open_interest"] == 850000


def test_delta_hedger_neutral_tolerance():
    # Delta balanced within +/- 0.35 threshold
    positions = [
        PositionDeltaSlice(symbol="NIFTY24500CE", quantity=65, delta_per_unit=0.50),
        PositionDeltaSlice(symbol="NIFTY24500PE", quantity=65, delta_per_unit=-0.48),
    ]
    decision = DynamicDeltaHedger.evaluate_portfolio_delta(positions, underlying_lot_size=65)
    assert isinstance(decision, DeltaHedgeDecision)
    assert decision.hedge_required is False
    assert decision.recommended_action == "NO_HEDGE_WITHIN_TOLERANCE"
    assert decision.hedge_quantity_units == 0


def test_delta_hedger_skew_trigger():
    # Long delta breakout requiring protective sell hedge
    positions = [
        PositionDeltaSlice(symbol="NIFTY24500CE", quantity=130, delta_per_unit=0.75),  # +97.5 delta
        PositionDeltaSlice(symbol="NIFTY24500PE", quantity=65, delta_per_unit=-0.20),  # -13.0 delta
    ]
    # Net delta = 84.5 / 65 = 1.30 > 0.35 threshold
    decision = DynamicDeltaHedger.evaluate_portfolio_delta(positions, underlying_lot_size=65)
    assert decision.hedge_required is True
    assert decision.recommended_action == "SELL_MINI_FUTURES_HEDGE"
    assert decision.hedge_quantity_units > 0


def test_expiry_roller_decision():
    # Expiry day at 14:20 IST -> Roll recommended
    cand_roll = ExpiryRollCandidate(
        symbol="NIFTY26NOV24500CE",
        underlying="NIFTY",
        expiry_date="2026-11-26",
        strike=24500,
        option_type="CE",
        days_to_expiry=0,
        current_time_ist="14:20",
    )
    decision = WeeklyExpiryRoller.evaluate_expiry_roll(cand_roll)
    assert decision.roll_recommended is True
    assert decision.target_next_expiry_cycle == "NEXT_WEEKLY_CONTRACT"

    # Non-expiry day -> Hold
    cand_hold = ExpiryRollCandidate(
        symbol="NIFTY26NOV24500CE",
        underlying="NIFTY",
        expiry_date="2026-11-26",
        strike=24500,
        option_type="CE",
        days_to_expiry=3,
        current_time_ist="10:15",
    )
    decision_hold = WeeklyExpiryRoller.evaluate_expiry_roll(cand_hold)
    assert decision_hold.roll_recommended is False
    assert decision_hold.target_next_expiry_cycle == "HOLD_CURRENT"


def test_retrospective_daemon_generation():
    fills = [
        DailyTradeFillSummary(
            order_id="ORD-01",
            symbol="NIFTY24500CE",
            side="BUY",
            lots=2,
            touch_price=200.0,
            actual_fill_price=200.15,
            realized_pnl_inr=15000.0,
            broker_order_latency_ms=12.5,
        ),
        DailyTradeFillSummary(
            order_id="ORD-02",
            symbol="NIFTY24500PE",
            side="SELL",
            lots=2,
            touch_price=180.0,
            actual_fill_price=180.10,
            realized_pnl_inr=-3500.0,
            broker_order_latency_ms=9.8,
        ),
    ]
    report = PostMarketRetrospectiveDaemon.generate_daily_retrospective(fills, trading_date="2026-11-11")
    assert isinstance(report, DailyRetrospectiveReport)
    assert report.total_trades_executed == 2
    assert report.gross_realized_pnl_inr == 11500.0
    assert report.icai_section_44ab_turnover_inr == 18500.0
    assert report.slippage_anomaly_flagged is False
    assert "POST-MARKET RETROSPECTIVE" in report.executive_telegram_markdown


def test_interactive_telegram_bot_commands():
    # Webhook token authentication
    assert InteractiveTelegramBotHandler.verify_webhook_token(TELEGRAM_BOT_SECRET) is True
    assert InteractiveTelegramBotHandler.verify_webhook_token("wrong_token") is False

    # Status command
    status_resp = InteractiveTelegramBotHandler.process_command("/status", chat_id=12345)
    assert status_resp.action_taken == "STATUS_REPORTED"
    assert "ONLINE" in status_resp.response_text_markdown

    # PnL command
    pnl_resp = InteractiveTelegramBotHandler.process_command("/pnl", chat_id=12345)
    assert pnl_resp.action_taken == "PNL_REPORTED"
    assert "INTRADAY PnL REPORT" in pnl_resp.response_text_markdown

    # Stop Loss command
    sl_resp = InteractiveTelegramBotHandler.process_command("/sl", chat_id=12345)
    assert sl_resp.action_taken == "SL_REPORTED"
    assert "RATCHET FLOORS" in sl_resp.response_text_markdown

    # Emergency Kill command
    kill_resp = InteractiveTelegramBotHandler.process_command("/killall", user_id="TRADER_ALPHA", chat_id=12345)
    assert kill_resp.action_taken == "PORTFOLIO_LIQUIDATED"
    assert "EMERGENCY KILL-SWITCH TRIGGERED" in kill_resp.response_text_markdown
