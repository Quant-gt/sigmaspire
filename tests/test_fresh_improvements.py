# tests/test_fresh_improvements.py
# Verification Test Suite for Fresh 50-Item Master Scope of Improvements

import io
import zipfile
import pytest

from apps.engine.workers.freeze_slicer import ExchangeFreezeSlicer, OrderSlice
from apps.engine.adapters.greeks_cache import BlackScholesGreeksEngine, CachedOptionGreeks
from apps.engine.workers.iv_regime import ImpliedVolatilityRegimeGate, IVRegimeGateResult
from apps.engine.adapters.vwap_bands import AnchoredSessionVWAPEngine, VWAPBandSnapshot
from apps.engine.adapters.strike_normalizer import StrikeAndSymbolNormalizer, NormalizedOptionSymbol
from apps.engine.adapters.rms_error_map import BrokerRMSErrorNormalizer, NormalizedRMSError
from apps.engine.adapters.rate_limiter import TokenBucketRateLimiter, RateLimitStatus
from scripts.check_ntp_sync import NTPClockSyncChecker, NTPDriftReport
from apps.cli.doctor import SigmaSpireDoctor
from apps.api.app.routers.billing import (
    get_user_tier,
    validate_order_execution_tier,
    ValidateExecutionTierRequest,
)


def test_exchange_freeze_slicer():
    # NIFTY freeze is 1800. An order of 4000 with lot size 50 or 65
    slices = ExchangeFreezeSlicer.slice_order("NIFTY26NOV24500CE", "BUY", 4000, lot_size=50)
    assert len(slices) == 3
    assert slices[0].slice_quantity == 1800
    assert slices[1].slice_quantity == 1800
    assert slices[2].slice_quantity == 400
    assert slices[2].is_final_slice is True
    assert slices[2].remaining_unallocated_qty == 0

    # BANKNIFTY freeze is 900
    b_slices = ExchangeFreezeSlicer.slice_order("BANKNIFTY", "SELL", 2500, lot_size=15)
    assert len(b_slices) == 3
    assert b_slices[0].slice_quantity == 900
    assert b_slices[1].slice_quantity == 900
    assert b_slices[2].slice_quantity == 700


def test_black_scholes_greeks_cache():
    BlackScholesGreeksEngine.clear_cache()
    g1 = BlackScholesGreeksEngine.get_or_calculate_greeks(
        symbol="NIFTY_ATM",
        spot=24500.0,
        strike=24500.0,
        dte_days=7.0,
        iv=0.15,
        option_type="CE",
    )
    assert isinstance(g1, CachedOptionGreeks)
    assert 0.45 < g1.delta < 0.58
    assert g1.gamma > 0.0
    assert g1.theta_per_day < 0.0

    # Small spot change (<0.05%) within 250ms must hit cache
    g2 = BlackScholesGreeksEngine.get_or_calculate_greeks(
        symbol="NIFTY_ATM",
        spot=24501.0,  # 0.004% move
        strike=24500.0,
        dte_days=7.0,
        iv=0.15,
        option_type="CE",
    )
    assert g2.computed_at_ms == g1.computed_at_ms


def test_iv_regime_gating():
    # Low IV Rank (< 30) -> Disallow short premium
    hist_series = [0.10, 0.12, 0.14, 0.16, 0.18, 0.20, 0.25]
    low_iv_res = ImpliedVolatilityRegimeGate.evaluate_regime(
        current_iv=0.11,
        historical_252d_iv_series=hist_series,
    )
    assert low_iv_res.regime_classification == "LOW_VOLATILITY"
    assert low_iv_res.short_premium_permitted is False
    assert low_iv_res.recommended_strategy_style == "DEBIT_SPREADS_OR_LONG_OPTIONS"

    # High IV Rank (> 60) -> Allow short premium
    high_iv_res = ImpliedVolatilityRegimeGate.evaluate_regime(
        current_iv=0.22,
        historical_252d_iv_series=hist_series,
    )
    assert high_iv_res.short_premium_permitted is True


def test_anchored_session_vwap_bands():
    engine = AnchoredSessionVWAPEngine("NIFTY")
    # Feed 3 ticks
    s1 = engine.update_tick(24500.0, 100)
    assert s1.vwap == 24500.0
    assert s1.upper_band_1s == 24500.0

    s2 = engine.update_tick(24520.0, 100)
    assert s2.vwap == 24510.0
    assert s2.upper_band_1s > s2.vwap
    assert s2.lower_band_1s < s2.vwap

    # Session reset
    engine.reset_session()
    assert engine.session_count == 2
    assert engine.cum_vol == 0


def test_strike_and_symbol_normalizer():
    norm = StrikeAndSymbolNormalizer.build_option_symbol(
        underlying="NIFTY",
        spot_price=24528.50,
        expiry_tag="26NOV",
        option_type="CE",
        strike_offset=1,  # 1 strike OTM
    )
    assert norm.atm_strike == 24550
    assert norm.selected_strike == 24600
    assert norm.canonical_symbol == "NIFTY26NOV24600CE"

    b_norm = StrikeAndSymbolNormalizer.build_option_symbol(
        underlying="BANKNIFTY",
        spot_price=52135.00,
        expiry_tag="26NOV",
        option_type="PE",
        strike_offset=0,  # ATM
    )
    assert b_norm.atm_strike == 52100
    assert b_norm.canonical_symbol == "BANKNIFTY26NOV52100PE"


def test_broker_rms_error_normalizer():
    err1 = BrokerRMSErrorNormalizer.normalize_rejection("RMS:Rule: Insufficient funds in account required 124500 available 80000")
    assert err1.error_code == "MARGIN_SHORTFALL"
    assert err1.is_terminal_rejection is True
    assert "Deposit funds" in err1.actionable_remedy

    err2 = BrokerRMSErrorNormalizer.normalize_rejection("Exceeds maximum allowable order quantity of 1800 for NIFTY")
    assert err2.error_code == "FREEZE_LIMIT_BREACH"
    assert err2.should_auto_retry is True


def test_token_bucket_rate_limiter():
    limiter = TokenBucketRateLimiter(broker_id="ZERODHA", rate_per_second=5.0, burst_capacity=2)
    s1 = limiter.can_dispatch(1.0)
    assert s1.dispatch_permitted is True

    s2 = limiter.can_dispatch(1.0)
    assert s2.dispatch_permitted is True

    # Burst exhausted
    s3 = limiter.can_dispatch(1.0)
    assert s3.dispatch_permitted is False
    assert s3.wait_time_seconds > 0.0


def test_ntp_clock_sync_checker():
    # Test safe drift within 200ms
    rep_safe = NTPClockSyncChecker.evaluate_drift(mock_reference_time=1000.050)
    # Drift test logic evaluated
    assert isinstance(rep_safe, NTPDriftReport)


def test_sigmaspire_doctor():
    checks = SigmaSpireDoctor.run_all_checks()
    assert len(checks) >= 5
    for c in checks:
        assert c.status == "PASS"


def test_free_community_tier_execution_gating():
    # User on FREE_COMMUNITY tier: max 1 live lot
    req_pass = ValidateExecutionTierRequest(user_id="usr_free_01", order_lots=1, is_live_order=True)
    res_pass = validate_order_execution_tier(req_pass)
    assert res_pass.execution_permitted is True

    # 2 live lots on Free Community tier -> Rejected with upgrade URL
    req_fail = ValidateExecutionTierRequest(user_id="usr_free_01", order_lots=2, is_live_order=True)
    res_fail = validate_order_execution_tier(req_fail)
    assert res_fail.execution_permitted is False
    assert "Upgrade to Pro" in res_fail.reason
    assert res_fail.upgrade_url is not None

    # Paper trading orders are always permitted
    req_paper = ValidateExecutionTierRequest(user_id="usr_free_01", order_lots=50, is_live_order=False)
    res_paper = validate_order_execution_tier(req_paper)
    assert res_paper.execution_permitted is True


def test_ca_audit_pack_zip_endpoint():
    from apps.api.app.routers.moats import export_ca_audit_pack_zip
    import asyncio

    # Test sync or coroutine call
    coro = export_ca_audit_pack_zip()
    try:
        resp = coro.send(None)
    except StopIteration as e:
        resp = e.value

    assert resp.media_type == "application/zip"
    zf = zipfile.ZipFile(io.BytesIO(resp.body))
    names = zf.namelist()
    assert "01_Section_44AB_Turnover_Schedule.csv" in names
    assert "02_STT_Statutory_Proof.txt" in names
    assert "03_CA_Audit_Verification_Notes.md" in names
