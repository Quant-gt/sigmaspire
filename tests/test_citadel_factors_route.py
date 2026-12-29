import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.api.app.routers.citadel import (
    evolve_citadel_alpha_factors,
    CitadelFactorEvolutionRequest,
)

def test_evolve_factors_endpoint():
    req = CitadelFactorEvolutionRequest(
        universe="NIFTY50",
        lookback_bars=120,
        include_synthetic_shock_bars=False,
    )
    coro = evolve_citadel_alpha_factors(req, staff_email="shekhar@sigmaspire.in")
    try:
        coro.send(None)
    except StopIteration as e:
        resp = e.value

    assert resp.universe == "NIFTY50"
    assert resp.bars_evaluated == 120
    assert resp.total_candidates_screened == 3
    assert len(resp.evolved_factors) == 3
    print(f"[PASS] /factors/evolve Endpoint Verified. Total: {resp.total_candidates_screened}, Promoted: {resp.promoted_factors_count}")

if __name__ == "__main__":
    test_evolve_factors_endpoint()
