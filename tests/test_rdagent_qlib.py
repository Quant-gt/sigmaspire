import sys
import os
import numpy as np
import polars as pl

sys.path.insert(0, os.path.abspath("."))
from apps.citadel_ai.rdagent_qlib_factory import CitadelRDAgentQlibFactory

def test_autonomous_evolution_cycle():
    np.random.seed(42)
    n = 100
    prices = 24500.0 + np.cumsum(np.random.normal(0, 5, n))
    highs = prices + np.random.uniform(2, 10, n)
    lows = prices - np.random.uniform(2, 10, n)
    vwaps = (prices + highs + lows) / 3.0
    vols = np.random.uniform(5000, 20000, n)
    fwd_ret = np.random.normal(0.001, 0.005, n)

    panel = pl.DataFrame({
        "timestamp": list(range(n)),
        "symbol": ["NIFTY"] * n,
        "close": prices,
        "high": highs,
        "low": lows,
        "vwap": vwaps,
        "volume": vols,
        "forward_return_12b": fwd_ret,
    })

    reports = CitadelRDAgentQlibFactory.execute_autonomous_evolution_cycle(panel)

    assert len(reports) == 3
    # Verify report fields
    for r in reports:
        assert r.factor_id.startswith("QLIB_ALPHA_")
        assert len(r.qlib_expression) > 0
        assert isinstance(r.promoted_to_citadel_ast, bool)
        assert r.information_ratio_ir >= 0.0

    print(f"[PASS] Evaluated {len(reports)} Qlib candidate factors successfully.")
    for r in reports:
        print(f"       Factor: {r.factor_id} | IC: {r.information_coefficient_ic} | RankIC: {r.rank_ic} | IR: {r.information_ratio_ir} | Promoted: {r.promoted_to_citadel_ast}")

if __name__ == "__main__":
    test_autonomous_evolution_cycle()
