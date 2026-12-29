import sys
import os
import numpy as np

sys.path.insert(0, os.path.abspath("."))
from apps.engine.backtest.timesfm_engine import SigmaSpireTimesFM3Engine

def test_timesfm_cone_generation():
    engine = SigmaSpireTimesFM3Engine(device="cpu")

    # Generate mock 5-minute spot price series for NIFTY around 24500
    np.random.seed(42)
    history = 24500.0 + np.cumsum(np.random.normal(0, 10, 500))

    response = engine.forecast_probability_cone(
        symbol="NIFTY",
        spot_history=history,
        horizon=12,
        strike_step=50,
    )

    assert response.symbol == "NIFTY"
    assert response.horizon_steps == 12
    assert len(response.point_forecast) == 12
    assert len(response.quantile_10_lower_cone) == 12
    assert len(response.quantile_90_upper_cone) == 12

    # Check quantile monotonicity
    for i in range(12):
        assert response.quantile_10_lower_cone[i] <= response.quantile_20[i]
        assert response.quantile_20[i] <= response.quantile_50_median[i]
        assert response.quantile_50_median[i] <= response.quantile_80[i]
        assert response.quantile_80[i] <= response.quantile_90_upper_cone[i]

    # Verify strike safety bounds
    assert response.recommended_short_put_strike <= min(response.quantile_10_lower_cone)
    assert response.recommended_short_call_strike >= max(response.quantile_90_upper_cone)
    assert response.recommended_short_put_strike % 50 == 0
    assert response.recommended_short_call_strike % 50 == 0

    print(f"[PASS] TimesFM Cone Verified.")
    print(f"       Spot={history[-1]:.2f}")
    print(f"       Safe Put Strike={response.recommended_short_put_strike} (Lower Cone Min={min(response.quantile_10_lower_cone)})")
    print(f"       Safe Call Strike={response.recommended_short_call_strike} (Upper Cone Max={max(response.quantile_90_upper_cone)})")

if __name__ == "__main__":
    test_timesfm_cone_generation()
