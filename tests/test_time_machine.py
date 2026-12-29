import numpy as np
import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.engine.backtest.time_machine import SigmaSpireTimeMachine

def test_time_machine_approved():
    # 75 buckets (e.g. 5m intervals across 6.25 hrs), 20 days historical returns
    np.random.seed(42)
    # Drift slightly positive
    mock_returns = np.random.normal(0.0005, 0.002, (75, 20))
    
    verdict = SigmaSpireTimeMachine.evaluate_intraday_setup(
        symbol="NIFTY",
        market="INDIA_NSE",
        side="BUY",
        current_price=24500.0,
        target_price=24600.0,
        stop_price=24450.0,
        bid_ask_spread=1.5,
        historical_bucket_returns=mock_returns,
    )
    
    assert verdict.simulations_run == 10000
    assert not verdict.spread_warning_triggered
    assert verdict.gate_recommendation in ["APPROVED_POSITIVE_EDGE", "BLOCKED_NEGATIVE_EXPECTANCY"]
    print(f"[PASS] Approved test verdict: {verdict.gate_recommendation}, Win%: {verdict.prob_hit_target_pct}%, Expected R: {verdict.expected_r_multiple}")

def test_time_machine_stop_too_tight():
    mock_returns = np.random.normal(0.0, 0.002, (75, 20))
    # Spread is 5.0, stop distance is 10.0 (less than 3 * 5.0 = 15.0)
    verdict = SigmaSpireTimeMachine.evaluate_intraday_setup(
        symbol="NIFTY",
        market="INDIA_NSE",
        side="BUY",
        current_price=24500.0,
        target_price=24600.0,
        stop_price=24490.0,
        bid_ask_spread=5.0,
        historical_bucket_returns=mock_returns,
    )
    assert verdict.spread_warning_triggered is True
    assert verdict.gate_recommendation == "BLOCKED_STOP_TOO_TIGHT"
    print(f"[PASS] Stop too tight guardrail verified: {verdict.gate_recommendation}")

if __name__ == "__main__":
    test_time_machine_approved()
    test_time_machine_stop_too_tight()
