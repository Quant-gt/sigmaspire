from datetime import date
from decimal import Decimal
import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.api.app.routers.powerhouse import (
    translate_nse_symbol_across_brokers,
    optimize_portfolio_lots_hrp,
    build_verified_quantstats_tearsheet,
    compute_timesfm_intraday_cone,
    run_citadel_kronos_kline_model,
    run_citadel_rd_agent_qlib_loop,
)
from apps.engine.backtest.riskfolio_allocator import StrategyAllocationInput

def resolve(coro):
    try:
        coro.send(None)
    except StopIteration as e:
        return e.value

def test_openalgo_rosetta_route():
    res = resolve(
        translate_nse_symbol_across_brokers(
            underlying="NIFTY",
            expiry_iso="2026-11-12",
            strike=24500,
            instrument_type="CE",
        )
    )
    assert res["openalgo_canonical"] == "NIFTY12NOV2624500CE"
    assert "ZERODHA" in res["broker_translations"]
    assert "ANGELONE" in res["broker_translations"]
    assert "FYERS" in res["broker_translations"]
    assert "SHOONYA" in res["broker_translations"]
    print(f"[PASS] Powerhouse Rosetta: {res['openalgo_canonical']} -> {res['broker_translations']['SHOONYA']}")

def test_riskfolio_route():
    import numpy as np
    np.random.seed(42)
    r1 = list(np.random.normal(0.12, 0.8, 40))
    r2 = list(np.random.normal(0.08, 0.5, 40))
    strat1 = StrategyAllocationInput(
        strategy_id="ST_01",
        strategy_name="Trend",
        margin_per_lot_inr=Decimal("100000.00"),
        daily_returns_pct=r1,
    )
    strat2 = StrategyAllocationInput(
        strategy_id="ST_02",
        strategy_name="Theta",
        margin_per_lot_inr=Decimal("60000.00"),
        daily_returns_pct=r2,
    )
    res = resolve(
        optimize_portfolio_lots_hrp(
            total_capital_inr=1000000.0,
            strategies=[strat1, strat2],
        )
    )
    assert res.total_capital_inr == Decimal("1000000.0")
    assert len(res.recommended_lots) == 2
    print(f"[PASS] Powerhouse Riskfolio: Lots={res.recommended_lots}")

def test_quantstats_route():
    res = resolve(
        build_verified_quantstats_tearsheet(
            strategy_id="WB_03",
            ast_sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            dates=["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04"],
            daily_net_returns_pct=[0.5, -0.2, 0.4, 0.1],
        )
    )
    assert res.strategy_id == "WB_03"
    assert len(res.tearsheet_verification_hash) == 64
    print(f"[PASS] Powerhouse QuantStats: Hash={res.tearsheet_verification_hash[:16]}...")

def test_timesfm_route():
    res = resolve(
        compute_timesfm_intraday_cone(
            symbol="NIFTY",
            recent_spot_prices=[24500.0 + i for i in range(50)],
            horizon_bars=12,
            strike_step=50,
        )
    )
    assert res.symbol == "NIFTY"
    assert len(res.quantile_10_lower_cone) == 12
    assert res.recommended_short_put_strike % 50 == 0
    print(f"[PASS] Powerhouse TimesFM: Put={res.recommended_short_put_strike}, Call={res.recommended_short_call_strike}")

def test_citadel_kronos_route():
    res = resolve(
        run_citadel_kronos_kline_model(
            symbol="NIFTY",
            current_iv_pct=14.2,
            _staff="admin@sigmaspire.internal",
        )
    )
    assert res.symbol == "NIFTY"
    assert res.kronos_regime_signal in [
        "SELL_VEGA_VRP_RICH",
        "BUY_GAMMA_RV_EXPLOSION",
        "DIRECTIONAL_BULL_BREAKOUT",
        "DIRECTIONAL_BEAR_BREAKDOWN",
        "NEUTRAL_CONSOLIDATION",
    ]
    print(f"[PASS] Powerhouse Kronos: Regime={res.kronos_regime_signal}")

def test_citadel_rd_agent_route():
    res = resolve(
        run_citadel_rd_agent_qlib_loop(
            _staff="admin@sigmaspire.internal"
        )
    )
    assert len(res) == 3
    print(f"[PASS] Powerhouse RD-Agent: Evaluated {len(res)} factors.")

if __name__ == "__main__":
    test_openalgo_rosetta_route()
    test_riskfolio_route()
    test_quantstats_route()
    test_timesfm_route()
    test_citadel_kronos_route()
    test_citadel_rd_agent_route()
