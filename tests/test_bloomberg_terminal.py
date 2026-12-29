"""
Unit tests for OpenBB v5 Bloomberg Terminal Bridge & NSE F&O Ban Guard router.
Verifies Bloomberg <GO> command parsing, layout preset mapping, lot sizing,
and the sacred NSE F&O ban assertion rule (fresh entries blocked, exit orders permitted).
"""
from datetime import datetime, timezone
import pytest
from fastapi import HTTPException
from apps.api.app.routers.bloomberg_terminal import (
    NSEFOBanAndCorporateActionGuard,
    SigmaSpireOpenBBTerminalBridge,
)


def run_coro(coro):
    try:
        coro.send(None)
    except StopIteration as e:
        return e.value


def test_bloomberg_terminal_command_parsing():
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    NSEFOBanAndCorporateActionGuard._last_fetched_date = today_str
    NSEFOBanAndCorporateActionGuard._banned_symbols_cache = {"SAIL", "DELTACORP"}

    bridge = SigmaSpireOpenBBTerminalBridge()

    # NIFTY OVME test
    res = run_coro(bridge.execute_terminal_command("NIFTY OVME <GO>"))
    assert res.resolved_ticker == "NIFTY"
    assert res.function_code == "OVME"
    assert res.market_region == "INDIA_NSE_BSE"
    assert res.panel_layout_preset == "3_PANE_3D_VOL_SURFACE_GREEKS_AND_CONES"
    assert res.openbb_data_payload["lot_size"] == 65
    assert res.openbb_data_payload["openbb_v5_provider"] == "nse_openalgo_stream"
    assert res.nse_fo_ban_restricted is False

    # BANKNIFTY DES test
    res_bn = run_coro(bridge.execute_terminal_command("BANKNIFTY DES <GO>"))
    assert res_bn.resolved_ticker == "BANKNIFTY"
    assert res_bn.function_code == "DES"
    assert res_bn.openbb_data_payload["lot_size"] == 30
    assert res_bn.panel_layout_preset == "2_PANE_SECURITY_MASTER_AND_FILINGS"

    # US Equity FA test
    res_us = run_coro(bridge.execute_terminal_command("NVDA FA <GO>"))
    assert res_us.resolved_ticker == "NVDA"
    assert res_us.function_code == "FA"
    assert res_us.market_region == "US_GLOBAL"
    assert res_us.panel_layout_preset == "4_PANE_OPENBB_FUNDAMENTALS_AND_RATIOS"
    assert res_us.openbb_data_payload["lot_size"] == 1
    assert res_us.openbb_data_payload["openbb_v5_provider"] == "openbb_yfinance_sec_fred"


def test_nse_fo_ban_guard_assertions():
    guard = NSEFOBanAndCorporateActionGuard
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    guard._banned_symbols_cache = {"SAIL", "DELTACORP", "ZEEL"}
    guard._last_fetched_date = today_str

    # Exit order must always pass, even for banned symbols
    run_coro(guard.assert_not_in_fo_ban("SAIL", is_exit_order=True))

    # Clean unbanned entry must pass
    run_coro(guard.assert_not_in_fo_ban("RELIANCE", is_exit_order=False))

    # Fresh entry into banned security MUST raise HTTP 403
    with pytest.raises(HTTPException) as exc_info:
        run_coro(guard.assert_not_in_fo_ban("SAIL", is_exit_order=False))
    assert exc_info.value.status_code == 403
    assert "NSE F&O BAN GUARD" in exc_info.value.detail
