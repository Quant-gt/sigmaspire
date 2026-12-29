"""
Unit tests for SigmaSpire 5-Moat Institutional Architecture & OpenBB Workspace Native Bridge.
Tests:
  - Moat 1: Corporate Actions & NSE F&O Ban Healer (with Square-Off Immunity)
  - Moat 2: L2 5-Depth Orderbook Impact Cost & Numba JIT Iceberg Slicer
  - Moat 3: Out-of-Band Signed HMAC-SHA256 Emergency Kill-Switch
  - Moat 4: ICAI Section 44AB F&O Tax Audit Engine
  - Moat 5: Page-Hinkley / CUSUM Strategy Decay & Regime Drift Radar (Numba JIT)
  - OpenBB Workspace Contract: widgets.json, apps.json & Excel UDF formula evaluation
"""
from decimal import Decimal
import hashlib
import hmac
import pytest

from apps.api.app.services.moats import (
    NSECorporateActionAndBanHealer,
    SigmaSpireL2ImpactEngine,
    SigmaSpireOutOfBandSwitch,
    SigmaSpireICAITaxEngine,
    ClosedPositionTaxRecord,
    SigmaSpireCUSUMDriftRadar,
    AtomicMultiLegSpreadGuard,
    LegFillStatus,
    MOAT_HMAC_SECRET,
)
from apps.api.app.routers.openbb_workspace import (
    get_openbb_workspace_widgets,
    get_openbb_workspace_apps,
    evaluate_openbb_excel_formula,
)


def run_coro(coro):
    try:
        coro.send(None)
    except StopIteration as e:
        return e.value


def test_moat1_corporate_action_and_fo_ban_healing():
    # 1. Ticker Rename auto-healing: ZOMATO -> ETERNAL
    zomato_res = NSECorporateActionAndBanHealer.normalize_and_verify_tradability("ZOMATO")
    assert zomato_res["resolved_symbol"] == "ETERNAL"
    assert zomato_res["corporate_action_applied"] == "TICKER_RENAME"
    assert zomato_res["order_routing_permitted"] is True

    # 2. Stock Split mapping: BAJFINANCE_PRE_SPLIT -> BAJFINANCE
    baj_res = NSECorporateActionAndBanHealer.normalize_and_verify_tradability("BAJFINANCE_PRE_SPLIT")
    assert baj_res["resolved_symbol"] == "BAJFINANCE"
    assert baj_res["corporate_action_applied"] == "STOCK_SPLIT"

    # 3. F&O Ban: SAIL fresh entry blocked
    sail_entry = NSECorporateActionAndBanHealer.normalize_and_verify_tradability("SAIL", is_exit_or_square_off=False)
    assert sail_entry["in_nse_fo_ban_list"] is True
    assert sail_entry["order_routing_permitted"] is False
    assert sail_entry["status_note"] == "BLOCKED_NSE_FO_BAN_95_MWPL"

    # 4. F&O Ban: SAIL square-off IMMUNITY permitted
    sail_exit = NSECorporateActionAndBanHealer.normalize_and_verify_tradability("SAIL", is_exit_or_square_off=True)
    assert sail_exit["in_nse_fo_ban_list"] is True
    assert sail_exit["order_routing_permitted"] is True
    assert sail_exit["status_note"] == "EXIT_IMMUNITY_PERMITTED_DESPITE_BAN"


def test_moat2_l2_impact_cost_and_iceberg_slicer():
    prices = [24500.0, 24500.5, 24501.0, 24501.5, 24502.0]
    quantities = [300, 400, 500, 600, 800]

    result = SigmaSpireL2ImpactEngine.analyze_l2_execution_impact(
        symbol="NIFTY",
        side="BUY",
        lots=20,
        lot_size=65,
        l2_prices=prices,
        l2_quantities=quantities,
    )
    assert result.total_quantity == 1300
    assert result.level1_touch_price == 24500.0
    assert result.expected_vwap_fill_price > 24500.0
    assert result.single_shot_impact_bps > 0.0
    assert result.iceberg_recommended is True
    assert result.recommended_iceberg_slices >= 2
    assert result.estimated_rupee_savings_with_iceberg >= 0.0


def test_moat3_out_of_band_hmac_killswitch():
    alert = SigmaSpireOutOfBandSwitch.build_signed_emergency_payload(
        user_id="usr_quant_01",
        deployment_id="DEP_NIFTY_TIMESFM_01",
        reason="PEAK_MARGIN_SHORTFALL",
        unhedged_symbol="NIFTY24600CE",
    )
    assert alert.trigger_reason == "PEAK_MARGIN_SHORTFALL"
    assert "kill-all" in alert.one_tap_square_off_url
    assert "roll-hedge" in alert.one_tap_hedge_roll_url
    assert alert.expires_in_seconds == 180

    exp_str = alert.one_tap_square_off_url.split("exp=")[1].split("&")[0]
    expected_msg = f"usr_quant_01|DEP_NIFTY_TIMESFM_01|PEAK_MARGIN_SHORTFALL|{exp_str}"
    recomputed_sig = hmac.new(MOAT_HMAC_SECRET.encode(), expected_msg.encode(), hashlib.sha256).hexdigest()
    assert alert.hmac_signature == recomputed_sig


def test_moat4_icai_section44ab_tax_turnover_engine():
    trades = [
        ClosedPositionTaxRecord(
            trade_id="TR-1",
            symbol="NIFTY24600CE",
            segment="NFO_OPT",
            gross_realized_pnl_inr=Decimal("50000.00"),
            stt_paid_inr=Decimal("250.00"),
            exchange_and_sebi_fees_inr=Decimal("50.00"),
            gst_18pct_inr=Decimal("18.00"),
            stamp_duty_inr=Decimal("15.00"),
            brokerage_inr=Decimal("40.00"),
        ),
        ClosedPositionTaxRecord(
            trade_id="TR-2",
            symbol="BANKNIFTY52000PE",
            segment="NFO_OPT",
            gross_realized_pnl_inr=Decimal("-30000.00"),
            stt_paid_inr=Decimal("150.00"),
            exchange_and_sebi_fees_inr=Decimal("35.00"),
            gst_18pct_inr=Decimal("12.00"),
            stamp_duty_inr=Decimal("10.00"),
            brokerage_inr=Decimal("40.00"),
        ),
    ]

    report = SigmaSpireICAITaxEngine.generate_ca_audit_pack(trades)
    assert report.icai_fno_tax_turnover_inr == Decimal("80000.00")
    assert report.gross_fno_pnl_inr == Decimal("20000.00")
    assert report.total_closed_positions == 2
    assert report.section_44ab_10cr_audit_triggered is False
    assert "ITR-3 Schedule BP" in report.section_44ad_warning


def test_moat5_cusum_drift_radar():
    healthy_series = [0.45, 0.50, 0.40, 0.48, 0.52, 0.38, 0.45, 0.42, 0.49, 0.44] * 3
    healthy_rep = SigmaSpireCUSUMDriftRadar.evaluate_strategy_health(
        strategy_id="TIMESFM_01",
        baseline_expected_r=0.45,
        live_r_series=healthy_series,
    )
    assert healthy_rep.structural_break_detected is False
    assert healthy_rep.autonomous_protective_action == "NOMINAL_FULL_LOT_SIZING"

    decaying_series = [-0.80, -0.90, -1.00, -0.75, -1.10, -0.95, -1.05, -0.85] * 2
    decay_rep = SigmaSpireCUSUMDriftRadar.evaluate_strategy_health(
        strategy_id="DECAYED_STRAT_02",
        baseline_expected_r=0.45,
        live_r_series=decaying_series,
    )
    assert decay_rep.structural_break_detected is True
    assert decay_rep.autonomous_protective_action == "CRITICAL_AUTO_THROTTLED_TO_1_LOT_AND_SHADOW"


def test_openbb_workspace_contract():
    widgets = run_coro(get_openbb_workspace_widgets())
    assert "sigmaspire_vol_surface_3d" in widgets
    assert "sigmaspire_l2_impact_cost" in widgets
    assert "sigmaspire_cusum_drift_radar" in widgets
    assert "sigmaspire_icai_tax_audit" in widgets

    apps = run_coro(get_openbb_workspace_apps())
    assert len(apps) >= 1
    assert apps[0]["id"] == "sigmaspire_india_fno_desk"

    formula_res = run_coro(evaluate_openbb_excel_formula("NIFTY", "TIMESFM_P10"))
    assert formula_res.value == 24250
    assert formula_res.unit == "strike_px"
    assert formula_res.formula == '=OBB.SIGMASPIRE("NIFTY", "TIMESFM_P10")'


def test_atomic_multi_leg_spread_guard():
    # 1. Balanced Spread (both legs filled)
    balanced_legs = [
        LegFillStatus(leg_id="LEG-1-CALL", symbol="NIFTY24600CE", filled=True, fill_price=110.0),
        LegFillStatus(leg_id="LEG-2-PUT", symbol="NIFTY24200PE", filled=True, fill_price=105.0),
    ]
    res_bal = AtomicMultiLegSpreadGuard.audit_and_reconcile_legs(balanced_legs)
    assert res_bal.is_protected is True
    assert res_bal.orphan_leg_detected is False
    assert res_bal.contingency_action == "NO_ACTION_SPREAD_BALANCED"

    # 2. Hazard: Orphan Leg (Leg 1 filled, Leg 2 rejected by exchange)
    hazard_legs = [
        LegFillStatus(leg_id="LEG-1-CALL", symbol="NIFTY24600CE", filled=True, fill_price=110.0),
        LegFillStatus(leg_id="LEG-2-PUT", symbol="NIFTY24200PE", filled=False),
    ]
    res_haz = AtomicMultiLegSpreadGuard.audit_and_reconcile_legs(hazard_legs)
    assert res_haz.is_protected is False
    assert res_haz.orphan_leg_detected is True
    assert res_haz.contingency_action == "AUTO_FLATTEN_ORPHAN_LEG_EXECUTED"
    assert "NIFTY24600CE" in res_haz.message
