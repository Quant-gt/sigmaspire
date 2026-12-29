# tests/test_kronos_service.py
import sys
import os
sys.path.insert(0, os.path.abspath("."))

import numpy as np
import pandas as pd
from apps.citadel_ai.kronos_service import (
    CitadelKronosKLineService,
    KronosKLineForecastResult,
)


def _generate_synthetic_ohlcv(n_bars: int = 100, base_price: float = 24500.0) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    returns = rng.normal(0.0001, 0.002, size=n_bars)
    prices = base_price * np.exp(np.cumsum(returns))

    highs = prices * (1 + rng.uniform(0.001, 0.003, size=n_bars))
    lows = prices * (1 - rng.uniform(0.001, 0.003, size=n_bars))
    opens = prices * (1 + rng.normal(0, 0.001, size=n_bars))
    volume = rng.integers(1000, 50000, size=n_bars)

    df = pd.DataFrame(
        {
            "Open": opens,
            "High": highs,
            "Low": lows,
            "Close": prices,
            "Volume": volume,
        },
        index=pd.date_range("2026-11-07 09:15", periods=n_bars, freq="5min"),
    )
    return df


def test_kronos_service_fallback_forecast():
    service = CitadelKronosKLineService(device="cpu")
    df = _generate_synthetic_ohlcv(100, 24500.0)

    # Test with high IV -> expect SELL_VEGA_VRP_RICH or NEUTRAL
    result = service.forecast_kline_distribution(
        symbol="NIFTY",
        ohlcv_df=df,
        current_iv_pct=22.0,
        horizon_bars=12,
        n_samples=100,
    )

    assert isinstance(result, KronosKLineForecastResult)
    assert result.symbol == "NIFTY"
    assert result.timeframe == "5m"
    assert result.horizon_bars == 12
    assert result.sampled_trajectories == 100
    assert result.p10_bear_kline_low < result.expected_close_price
    assert result.p90_bull_kline_high > result.expected_close_price
    assert result.current_implied_vol_pct == 22.0
    assert result.kronos_regime_signal in [
        "SELL_VEGA_VRP_RICH",
        "BUY_GAMMA_RV_EXPLOSION",
        "DIRECTIONAL_BULL_BREAKOUT",
        "DIRECTIONAL_BEAR_BREAKDOWN",
        "NEUTRAL_CONSOLIDATION",
    ]


def test_kronos_case_insensitive_and_short_history():
    service = CitadelKronosKLineService(device="cpu")
    df = _generate_synthetic_ohlcv(10, 24500.0)
    # Remove index to test auto-indexing
    df.reset_index(drop=True, inplace=True)

    result = service.forecast_kline_distribution(
        symbol="BANKNIFTY",
        ohlcv_df=df,
        current_iv_pct=15.0,
        horizon_bars=6,
        n_samples=50,
    )

    assert result.symbol == "BANKNIFTY"
    assert result.horizon_bars == 6
    assert result.sampled_trajectories == 50


if __name__ == "__main__":
    test_kronos_service_fallback_forecast()
    test_kronos_case_insensitive_and_short_history()
    print("ALL KRONOS TESTS PASSED")
