import sys
import os
import pandas as pd
import numpy as np

sys.path.insert(0, os.path.abspath("."))
from apps.engine.backtest.quantstats_engine import SigmaSpireQuantStatsEngine

def test_quantstats_tearsheet_generation():
    np.random.seed(42)
    # Generate 1 year of trading day returns (252 days)
    dates = [d.strftime("%Y-%m-%d") for d in pd.date_range("2026-01-01", periods=252, freq="B")]
    daily_returns = list(np.random.normal(0.12, 0.8, 252))

    tearsheet = SigmaSpireQuantStatsEngine.generate_verified_tearsheet(
        strategy_id="WB_03_IRON_CONDOR",
        ast_sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        dates=dates,
        daily_net_returns_pct=daily_returns,
        risk_free_rate_annual=0.068,
    )

    assert tearsheet.strategy_id == "WB_03_IRON_CONDOR"
    assert tearsheet.sharpe_ratio > 0.0
    assert tearsheet.sortino_ratio > 0.0
    assert 0.0 <= tearsheet.probabilistic_sharpe_ratio_pct <= 100.0
    assert tearsheet.profit_factor > 0.0
    assert len(tearsheet.tearsheet_verification_hash) == 64
    assert len(tearsheet.monthly_returns_matrix) > 0

    print(f"[PASS] TearSheet Verified: Sharpe={tearsheet.sharpe_ratio}, PSR={tearsheet.probabilistic_sharpe_ratio_pct}%, CAGR={tearsheet.cagr_pct}%")
    print(f"[PASS] Cryptographic Hash: {tearsheet.tearsheet_verification_hash}")

if __name__ == "__main__":
    test_quantstats_tearsheet_generation()
