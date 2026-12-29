"""
Unit test suite verifying high-performance Numba-compiled TradingView indicator kernels.
Tests exact mathematical properties, bounds, shape consistency, and NaN handling.
"""
import numpy as np
import pytest

from apps.engine.scanner.indicators_tv import (
    tv_sma,
    tv_ema,
    tv_rma,
    tv_wma,
    tv_hma,
    tv_vwma,
    tv_true_range,
    tv_atr,
    tv_supertrend,
    tv_rsi,
    tv_macd,
    tv_bollinger_bands,
    tv_stochastic,
    tv_stoch_rsi,
    tv_cci,
    tv_williams_r,
    tv_adx_dmi,
    tv_parabolic_sar,
    tv_session_vwap_with_bands,
    tv_central_pivot_range_cpr,
)


@pytest.fixture
def synthetic_ohlcv():
    np.random.seed(42)
    n = 200
    base = 100.0 + np.cumsum(np.random.randn(n) * 0.5)
    high = base + np.random.uniform(0.5, 2.0, n)
    low = base - np.random.uniform(0.5, 2.0, n)
    close = np.random.uniform(low, high)
    open_ = np.random.uniform(low, high)
    volume = np.random.uniform(1000, 50000, n)
    return {
        "open": open_,
        "high": high,
        "low": low,
        "close": close,
        "volume": volume,
        "n": n,
    }


def test_tv_smoothing_kernels(synthetic_ohlcv):
    close = synthetic_ohlcv["close"]
    n = len(close)

    # 1. SMA
    sma14 = tv_sma(close, 14)
    assert len(sma14) == n
    assert np.isnan(sma14[:13]).all()
    assert not np.isnan(sma14[13:]).any()
    assert np.isclose(sma14[13], np.mean(close[:14]))

    # 2. EMA
    ema14 = tv_ema(close, 14)
    assert len(ema14) == n
    assert np.isnan(ema14[:13]).all()
    assert not np.isnan(ema14[13:]).any()
    assert np.isclose(ema14[13], np.mean(close[:14]))

    # 3. RMA (Wilder's Smoothing)
    rma14 = tv_rma(close, 14)
    assert len(rma14) == n
    assert np.isnan(rma14[:13]).all()
    assert not np.isnan(rma14[13:]).any()
    assert np.isclose(rma14[13], np.mean(close[:14]))

    # 4. WMA
    wma14 = tv_wma(close, 14)
    assert len(wma14) == n
    assert np.isnan(wma14[:13]).all()
    assert not np.isnan(wma14[13:]).any()

    # 5. HMA
    hma14 = tv_hma(close, 14)
    assert len(hma14) == n

    # 6. VWMA
    vwma14 = tv_vwma(close, synthetic_ohlcv["volume"], 14)
    assert len(vwma14) == n
    assert np.isnan(vwma14[:13]).all()
    assert not np.isnan(vwma14[13:]).any()


def test_tv_oscillators_and_bands(synthetic_ohlcv):
    high = synthetic_ohlcv["high"]
    low = synthetic_ohlcv["low"]
    close = synthetic_ohlcv["close"]

    # 1. RSI
    rsi14 = tv_rsi(close, 14)
    valid_rsi = rsi14[~np.isnan(rsi14)]
    assert (valid_rsi >= 0.0).all() and (valid_rsi <= 100.0).all()

    # 2. MACD
    macd_line, signal_line, hist = tv_macd(close, 12, 26, 9)
    assert len(macd_line) == len(close)
    valid_idx = ~np.isnan(hist)
    assert np.isclose(hist[valid_idx], macd_line[valid_idx] - signal_line[valid_idx]).all()

    # 3. Bollinger Bands
    basis, upper, lower, pct_b = tv_bollinger_bands(close, 20, 2.0)
    valid_bb = ~np.isnan(basis)
    assert (upper[valid_bb] >= basis[valid_bb]).all()
    assert (basis[valid_bb] >= lower[valid_bb]).all()

    # 4. Stochastic
    k, d = tv_stochastic(high, low, close, 14, 3, 3)
    valid_k = k[~np.isnan(k)]
    assert (valid_k >= 0.0).all() and (valid_k <= 100.0).all()

    # 5. CCI
    cci20 = tv_cci(high, low, close, 20)
    assert len(cci20) == len(close)

    # 6. Williams %R
    wpr14 = tv_williams_r(high, low, close, 14)
    valid_wpr = wpr14[~np.isnan(wpr14)]
    assert (valid_wpr >= -100.0).all() and (valid_wpr <= 0.0).all()


def test_tv_volatility_and_trend(synthetic_ohlcv):
    high = synthetic_ohlcv["high"]
    low = synthetic_ohlcv["low"]
    close = synthetic_ohlcv["close"]
    n = len(close)

    # 1. True Range & ATR
    tr = tv_true_range(high, low, close)
    assert (tr[1:] >= 0.0).all()
    atr14 = tv_atr(high, low, close, 14)
    valid_atr = atr14[~np.isnan(atr14)]
    assert (valid_atr >= 0.0).all()

    # 2. Supertrend
    st_line, st_dir, final_upper, final_lower = tv_supertrend(high, low, close, 10, 3.0)
    assert len(st_line) == n
    assert len(st_dir) == n
    valid_dir = st_dir[~np.isnan(st_line)]
    assert set(np.unique(valid_dir)).issubset({1.0, -1.0})

    # 3. ADX & DMI
    adx, plus_di, minus_di = tv_adx_dmi(high, low, close, 14, 14)
    valid_adx = adx[~np.isnan(adx)]
    assert (valid_adx >= 0.0).all() and (valid_adx <= 100.0).all()

    # 4. Parabolic SAR
    sar = tv_parabolic_sar(high, low, 0.02, 0.02, 0.2)
    assert len(sar) == n
    assert not np.isnan(sar[2:]).any()


def test_tv_session_vwap_and_cpr(synthetic_ohlcv):
    high = synthetic_ohlcv["high"]
    low = synthetic_ohlcv["low"]
    close = synthetic_ohlcv["close"]
    volume = synthetic_ohlcv["volume"]
    n = len(close)

    # Session day IDs: 1 for first 100 bars, 2 for next 100 bars
    session_ids = np.ones(n, dtype=np.int64)
    session_ids[100:] = 2

    vwap, upper, lower = tv_session_vwap_with_bands(high, low, close, volume, session_ids, band_mult=1.5)
    assert len(vwap) == n
    assert (upper >= vwap).all()
    assert (vwap >= lower).all()

    # CPR test (Floor Pivots)
    p, bc, tc, r1, r2, s1, s2 = tv_central_pivot_range_cpr(25000.0, 24800.0, 24900.0)
    assert np.isclose(p, (25000.0 + 24800.0 + 24900.0) / 3.0)
    assert np.isclose(bc, (25000.0 + 24800.0) / 2.0)
    assert r1 > p > s1
    assert r2 > r1
    assert s2 < s1


# ============================================================================
# PARITY VERIFICATION TESTS FROM USER SPECIFICATION
# ============================================================================
from apps.engine.indicators.tv_parity_indicators import (
    tv_rsi as parity_tv_rsi,
    tv_supertrend as parity_tv_supertrend,
    tv_bollinger_bands as parity_tv_bollinger_bands,
    tv_session_vwap_with_bands as parity_tv_session_vwap_with_bands,
)


def test_bollinger_bands_uses_population_stdev_ddof_0():
    closes = np.linspace(24000.0, 24500.0, 30)
    mid, upper, lower, _ = parity_tv_bollinger_bands(closes, length=20, mult=2.0)
    expected_pop_std = np.std(closes[-20:], ddof=0)
    assert np.isclose(upper[-1] - mid[-1], 2.0 * expected_pop_std, atol=1e-9)


def test_session_vwap_resets_at_0915_new_day():
    high = np.array([100.0, 110.0, 200.0])
    low = np.array([100.0, 110.0, 200.0])
    close = np.array([100.0, 110.0, 200.0])
    vol = np.array([1000.0, 1000.0, 500.0])
    # Bar 0 & 1 are Day 1; Bar 2 is Day 2 (09:15 AM reset)
    days = np.array([20261105, 20261105, 20261106], dtype=np.int64)

    vwap, _, _ = parity_tv_session_vwap_with_bands(high, low, close, vol, days)
    assert np.isclose(vwap[0], 100.0)
    assert np.isclose(vwap[1], 105.0)
    # Bar 2 MUST reset to 200.0 and ignore Day 1's volume!
    assert np.isclose(vwap[2], 200.0)


def test_supertrend_ratchets_monotonically_within_trend():
    rng = np.random.default_rng(7)
    close = 24400.0 + np.cumsum(rng.normal(0, 15, size=200))
    high = close + 12.0
    low = close - 12.0
    st, direction, f_up, f_dn = parity_tv_supertrend(high, low, close, atr_period=10, multiplier=3.0)

    for i in range(11, len(close)):
        if direction[i] == 1 and direction[i - 1] == 1:
            # In a continuous uptrend, Final Lower Band can NEVER drop lower than previous bar
            assert f_dn[i] >= f_dn[i - 1] - 1e-9
