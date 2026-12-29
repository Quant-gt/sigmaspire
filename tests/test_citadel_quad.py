import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.api.app.routers.citadel import synthesize_quad_repo_alpha, CitadelQuadSynthesisRequest
from apps.citadel_ai.orchestrator import CitadelQuadRepoOrchestrator

def test_direct_synthesize():
    coro = CitadelQuadRepoOrchestrator.synthesize_staff_alpha(
        market="INDIA_NSE_FNO",
        underlying="NIFTY",
        paper_id="PAPER_01_VRP",
        spot_price=24500.0,
        implied_vol=14.5,
        realized_vol_5m=11.2,
    )
    try:
        coro.send(None)
    except StopIteration as e:
        report = e.value
    assert report.synthesis_id == "CITADEL-QUAD-NIFTY"
    assert report.repo2_trading_r1_reasoning.conviction_tier == "HIGH_CONVICTION_ALPHA"
    assert report.repo2_trading_r1_reasoning.volatility_adjusted_kelly_fraction == 0.33
    assert report.repo4_vibe_compiled_ast.strategy_name == "CITADEL-R1 [PAPER_01_VRP] NIFTY"
    assert report.stress_test_summary["win_rate_pct"] == 69.2
    assert report.kronos_forecast is not None
    assert report.kronos_forecast.symbol == "NIFTY"
    assert "kronos_kline_analyst" in report.repo3_trading_agents_committee
    print("[PASS] Direct Orchestrator Verified.")

def test_router_function():
    req = CitadelQuadSynthesisRequest(
        market="INDIA_NSE_FNO",
        underlying="NIFTY",
        paper_id="PAPER_01_VRP",
        spot_price=24500.0,
        implied_vol=14.5,
        realized_vol_5m=11.2,
    )
    coro = synthesize_quad_repo_alpha(req, staff_email="shekhar@sigmaspire.in")
    try:
        coro.send(None)
    except StopIteration as e:
        report = e.value
    assert report.synthesis_id == "CITADEL-QUAD-NIFTY"
    assert report.repo2_trading_r1_reasoning.conviction_tier == "HIGH_CONVICTION_ALPHA"
    print("[PASS] Router Function synthesize_quad_repo_alpha Verified.")

if __name__ == "__main__":
    test_direct_synthesize()
    test_router_function()
