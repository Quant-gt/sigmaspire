from datetime import datetime
from decimal import Decimal
import sys
import os
from zoneinfo import ZoneInfo
import httpx

sys.path.insert(0, os.path.abspath("."))
from apps.cli.day_trader import (
    DayTraderCopilotService,
    fetch_yahoo_intraday_returns,
    resolve_yahoo_symbol,
)


def test_copilot_trader_budget():
    res = DayTraderCopilotService.calculate_budget(
        account_equity=Decimal("500000.00"),
        entry_price=Decimal("24500.00"),
        stop_price=Decimal("24450.00"),
        max_risk_pct=Decimal("0.01"),  # 1% = 5,000 INR
        lot_size=65,                   # Nifty 65 unit lot
    )
    # 5,000 / 50 = 100 units -> 1 lot of 65 units = 65 units
    assert res.max_risk_capital == Decimal("5000.00")
    assert res.risk_per_share_or_unit == Decimal("50.00")
    assert res.approved_lots == 1
    assert res.approved_quantity == 65
    assert res.total_notional_exposure == Decimal("65") * Decimal("24500.00")


def test_copilot_trader_exit_guardrails():
    # Stop distance 4.0 < 3 * 2.0 (6.0) -> Rejection
    res_tight = DayTraderCopilotService.check_exit_guardrails(
        current_price=24500.0,
        stop_price=24496.0,
        bid_ask_spread=2.0,
    )
    assert res_tight["is_safe"] is False
    assert res_tight["verdict"] == "STOP_TOO_TIGHT_NOISE_REJECTION"

    # Stop distance 20.0 >= 3 * 2.0 -> Approved
    res_safe = DayTraderCopilotService.check_exit_guardrails(
        current_price=24500.0,
        stop_price=24480.0,
        bid_ask_spread=2.0,
    )
    assert res_safe["is_safe"] is True
    assert res_safe["verdict"] == "STOP_DISTANCE_VALID"


def test_copilot_time_machine_simulation():
    verdict = DayTraderCopilotService.run_time_machine(
        symbol="NIFTY",
        market="INDIA_NSE",
        side="BUY",
        current_price=24500.0,
        target_price=24600.0,
        stop_price=24450.0,
        bid_ask_spread=1.5,
    )
    assert verdict.simulations_run == 10000
    assert verdict.symbol == "NIFTY"
    assert 0.0 <= verdict.prob_hit_target_pct <= 100.0
    assert 0.0 <= verdict.prob_hit_stop_pct <= 100.0
    assert verdict.gate_recommendation in ["APPROVED_POSITIVE_EDGE", "BLOCKED_NEGATIVE_EXPECTANCY"]


def test_copilot_trader_plan_validation():
    # Valid Plan: Bullish, entry > vwap, RR = 2.0 (100 / 50)
    valid_plan = DayTraderCopilotService.evaluate_plan(
        symbol="NIFTY",
        market="INDIA_NSE",
        bias="BULLISH",
        entry_price=24500.0,
        stop_price=24450.0,
        target_price=24600.0,
        vwap_price=24480.0,
        bid_ask_spread=1.5,
    )
    assert valid_plan.is_valid_plan is True
    assert valid_plan.rr_ratio == 2.0
    assert valid_plan.vwap_aligned is True
    assert len(valid_plan.rejection_reasons) == 0

    # Invalid Plan: Bullish but entry < VWAP and RR < 1.5
    invalid_plan = DayTraderCopilotService.evaluate_plan(
        symbol="NIFTY",
        market="INDIA_NSE",
        bias="BULLISH",
        entry_price=24450.0,
        stop_price=24400.0,
        target_price=24500.0,  # RR = 50 / 50 = 1.0 < 1.5
        vwap_price=24480.0,    # Entry 24450 < 24480 VWAP
        bid_ask_spread=1.5,
    )
    assert invalid_plan.is_valid_plan is False
    assert any("below VWAP" in r for r in invalid_plan.rejection_reasons)
    assert any("Risk:Reward ratio" in r for r in invalid_plan.rejection_reasons)


def test_resolve_yahoo_symbol():
    assert resolve_yahoo_symbol("NIFTY", "INDIA_NSE") == "^NSEI"
    assert resolve_yahoo_symbol("BANKNIFTY", "INDIA_NSE") == "^NSEBANK"
    assert resolve_yahoo_symbol("reliance", "INDIA_NSE") == "RELIANCE.NS"
    assert resolve_yahoo_symbol("TCS.NS", "INDIA_NSE") == "TCS.NS"
    assert resolve_yahoo_symbol("AAPL", "US_EQUITIES") == "AAPL"


def test_fetch_yahoo_intraday_returns_filters_1515_ist(monkeypatch):
    ist = ZoneInfo("Asia/Kolkata")
    timestamps = []
    closes = []
    # 2 trading days, 5m bars from 09:15 to 15:25 IST (bars after 15:15 must be excluded)
    for day in (1, 2):
        px = 100.0
        for hour in range(9, 16):
            for minute in range(0, 60, 5):
                if hour == 9 and minute < 15:
                    continue
                if hour == 15 and minute > 25:
                    continue
                timestamps.append(int(datetime(2026, 12, day, hour, minute, tzinfo=ist).timestamp()))
                px += 0.5
                closes.append(px)

    class FakeResp:
        status_code = 200

        def json(self):
            return {
                "chart": {
                    "result": [
                        {
                            "timestamp": timestamps,
                            "indicators": {"quote": [{"close": closes}]},
                        }
                    ]
                }
            }

    monkeypatch.setattr(httpx, "get", lambda *args, **kwargs: FakeResp())
    mat = fetch_yahoo_intraday_returns("RELIANCE", market="INDIA_NSE")
    assert mat is not None
    # 09:15 to 15:15 inclusive = 73 bars -> 72 bar-to-bar returns across 2 days
    assert mat.shape == (72, 2)


if __name__ == "__main__":
    test_copilot_trader_budget()
    test_copilot_trader_exit_guardrails()
    test_copilot_time_machine_simulation()
    test_copilot_trader_plan_validation()
    print("ALL DAY TRADER SKILL TESTS PASSED!")
