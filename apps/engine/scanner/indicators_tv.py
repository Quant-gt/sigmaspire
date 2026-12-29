from __future__ import annotations

from typing import Tuple

import numpy as np

from numba import njit





# ============================================================================

# 1. CORE SMOOTHING KERNELS (SMA, EMA, WILDER'S RMA, WMA, HMA)

# ============================================================================



@njit(cache=True)

def tv_sma(src: np.ndarray, length: int) -> np.ndarray:

    """Exact TradingView `ta.sma(src, length)`."""

    n = len(src)

    out = np.full(n, np.nan, dtype=np.float64)

    if n < length or length <= 0:

        return out

    window_sum = 0.0

    for i in range(n):

        window_sum += src[i]

        if i >= length:

            window_sum -= src[i - length]

        if i >= length - 1:

            out[i] = window_sum / length

    return out





@njit(cache=True)

def tv_ema(src: np.ndarray, length: int) -> np.ndarray:

    """

    Exact TradingView `ta.ema(src, length)`.

    Seeds with the SMA of the first `length` valid (non-NaN) values, then applies alpha = 2 / (length + 1).

    """

    n = len(src)

    out = np.full(n, np.nan, dtype=np.float64)

    alpha = 2.0 / (length + 1.0)



    # Find first valid index

    first_valid = -1

    for i in range(n):

        if not np.isnan(src[i]):

            first_valid = i

            break

    if first_valid == -1 or (n - first_valid) < length:

        return out



    seed_idx = first_valid + length - 1

    seed_sum = 0.0

    for i in range(first_valid, seed_idx + 1):

        seed_sum += src[i]

    out[seed_idx] = seed_sum / length



    for i in range(seed_idx + 1, n):

        out[i] = alpha * src[i] + (1.0 - alpha) * out[i - 1]

    return out





@njit(cache=True)

def tv_rma(src: np.ndarray, length: int) -> np.ndarray:

    """

    Exact TradingView `ta.rma(src, length)` (Wilder's Smoothing).

    CRITICAL FOR RSI, ATR, AND ADX.

    Seeds with SMA of first `length` non-NaN bars, then applies alpha = 1 / length.

    """

    n = len(src)

    out = np.full(n, np.nan, dtype=np.float64)

    alpha = 1.0 / float(length)



    first_valid = -1

    for i in range(n):

        if not np.isnan(src[i]):

            first_valid = i

            break

    if first_valid == -1 or (n - first_valid) < length:

        return out



    seed_idx = first_valid + length - 1

    seed_sum = 0.0

    for i in range(first_valid, seed_idx + 1):

        seed_sum += src[i]

    out[seed_idx] = seed_sum / length



    for i in range(seed_idx + 1, n):

        out[i] = alpha * src[i] + (1.0 - alpha) * out[i - 1]

    return out





@njit(cache=True)

def tv_wma(src: np.ndarray, length: int) -> np.ndarray:

    """Exact TradingView `ta.wma(src, length)`."""

    n = len(src)

    out = np.full(n, np.nan, dtype=np.float64)

    denom = float(length * (length + 1)) / 2.0

    for i in range(length - 1, n):

        acc = 0.0

        valid = True

        for j in range(length):

            val = src[i - j]

            if np.isnan(val):

                valid = False

                break

            acc += val * float(length - j)

        if valid:

            out[i] = acc / denom

    return out





@njit(cache=True)

def tv_hma(src: np.ndarray, length: int) -> np.ndarray:

    """Exact TradingView `ta.hma(src, length)` (Hull Moving Average)."""

    half = max(1, int(length // 2))

    sqrt_len = max(1, int(np.floor(np.sqrt(length))))

    wma_half = tv_wma(src, half)

    wma_full = tv_wma(src, length)

    diff = 2.0 * wma_half - wma_full

    return tv_wma(diff, sqrt_len)





@njit(cache=True)

def tv_vwma(close: np.ndarray, volume: np.ndarray, length: int) -> np.ndarray:

    """Exact TradingView `ta.vwma(close, length)`."""

    pv = close * volume

    return tv_sma(pv, length) / (tv_sma(volume, length) + 1e-12)





# ============================================================================

# 2. MOMENTUM OSCILLATORS (RSI, MACD, STOCHASTIC, STOCHRSI, CCI, WILLR, MFI)

# ============================================================================



@njit(cache=True)

def tv_rsi(close: np.ndarray, length: int = 14) -> np.ndarray:

    """

    Exact TradingView `ta.rsi(close, 14)` using Wilder's RMA.

    """

    n = len(close)

    gains = np.full(n, np.nan, dtype=np.float64)

    losses = np.full(n, np.nan, dtype=np.float64)

    for i in range(1, n):

        diff = close[i] - close[i - 1]

        gains[i] = diff if diff > 0.0 else 0.0

        losses[i] = -diff if diff < 0.0 else 0.0



    avg_gain = tv_rma(gains, length)

    avg_loss = tv_rma(losses, length)



    rsi = np.full(n, np.nan, dtype=np.float64)

    for i in range(n):

        if not np.isnan(avg_gain[i]) and not np.isnan(avg_loss[i]):

            if avg_loss[i] == 0.0:

                rsi[i] = 100.0 if avg_gain[i] > 0.0 else 50.0

            else:

                rs = avg_gain[i] / avg_loss[i]

                rsi[i] = 100.0 - (100.0 / (1.0 + rs))

    return rsi





@njit(cache=True)

def tv_macd(

    close: np.ndarray, fast_len: int = 12, slow_len: int = 26, sig_len: int = 9

) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:

    """

    Exact TradingView `ta.macd(close, 12, 26, 9)` -> (macd_line, signal_line, histogram).

    """

    fast_ema = tv_ema(close, fast_len)

    slow_ema = tv_ema(close, slow_len)

    macd_line = fast_ema - slow_ema

    signal_line = tv_ema(macd_line, sig_len)

    hist = macd_line - signal_line

    return macd_line, signal_line, hist





@njit(cache=True)

def tv_stochastic(

    high: np.ndarray,

    low: np.ndarray,

    close: np.ndarray,

    k_period: int = 14,

    k_smooth: int = 3,

    d_smooth: int = 3,

) -> Tuple[np.ndarray, np.ndarray]:

    """Exact TradingView Stochastic (`%K`, `%D`)."""

    n = len(close)

    raw_k = np.full(n, np.nan, dtype=np.float64)

    for i in range(k_period - 1, n):

        hh = np.max(high[i - k_period + 1 : i + 1])

        ll = np.min(low[i - k_period + 1 : i + 1])

        denom = hh - ll

        raw_k[i] = 100.0 * (close[i] - ll) / denom if denom > 1e-12 else 50.0

    k_line = tv_sma(raw_k, k_smooth)

    d_line = tv_sma(k_line, d_smooth)

    return k_line, d_line





@njit(cache=True)

def tv_stoch_rsi(

    close: np.ndarray,

    rsi_len: int = 14,

    stoch_len: int = 14,

    k_smooth: int = 3,

    d_smooth: int = 3,

) -> Tuple[np.ndarray, np.ndarray]:

    """Exact TradingView Stochastic RSI (`%K`, `%D`)."""

    rsi = tv_rsi(close, rsi_len)

    n = len(close)

    raw_k = np.full(n, np.nan, dtype=np.float64)

    for i in range( n):

        if i >= stoch_len - 1 and not np.isnan(rsi[i - stoch_len + 1]):

            window = rsi[i - stoch_len + 1 : i + 1]

            hh = np.max(window)

            ll = np.min(window)

            denom = hh - ll

            raw_k[i] = 100.0 * (rsi[i] - ll) / denom if denom > 1e-12 else 50.0

    k_line = tv_sma(raw_k, k_smooth)

    d_line = tv_sma(k_line, d_smooth)

    return k_line, d_line





@njit(cache=True)

def tv_cci(

    high: np.ndarray, low: np.ndarray, close: np.ndarray, length: int = 20

) -> np.ndarray:

    """

    Exact TradingView `ta.cci(hlc3, 20)`.

    Uses Mean Absolute Deviation (MAD) around the current bar's SMA.

    """

    tp = (high + low + close) / 3.0

    sma_tp = tv_sma(tp, length)

    n = len(close)

    cci = np.full(n, np.nan, dtype=np.float64)

    for i in range(length - 1, n):

        mean_val = sma_tp[i]

        mad_acc = 0.0

        for j in range(length):

            mad_acc += abs(tp[i - j] - mean_val)

        mad = mad_acc / length

        cci[i] = (tp[i] - mean_val) / (0.015 * mad) if mad > 1e-12 else 0.0

    return cci





@njit(cache=True)

def tv_williams_r(

    high: np.ndarray, low: np.ndarray, close: np.ndarray, length: int = 14

) -> np.ndarray:

    """Exact TradingView `ta.wpr(14)`."""

    n = len(close)

    out = np.full(n, np.nan, dtype=np.float64)

    for i in range(length - 1, n):

        hh = np.max(high[i - length + 1 : i + 1])

        ll = np.min(low[i - length + 1 : i + 1])

        denom = hh - ll

        out[i] = -100.0 * (hh - close[i]) / denom if denom > 1e-12 else -50.0

    return out





# ============================================================================

# 3. VOLATILITY & TREND ENGINES (ATR, SUPERTREND, ADX/DMI, BOLLINGER, KELTNER, PSAR)

# ============================================================================



@njit(cache=True)

def tv_true_range(high: np.ndarray, low: np.ndarray, close: np.ndarray) -> np.ndarray:

    """Exact TradingView `ta.tr(true)`."""

    n = len(close)

    tr = np.empty(n, dtype=np.float64)

    tr[0] = high[0] - low[0]

    for i in range(1, n):

        hl = high[i] - low[i]

        hc = abs(high[i] - close[i - 1])

        lc = abs(low[i] - close[i - 1])

        tr[i] = max(hl, max(hc, lc))

    return tr





@njit(cache=True)

def tv_atr(

    high: np.ndarray, low: np.ndarray, close: np.ndarray, length: int = 14

) -> np.ndarray:

    """Exact TradingView `ta.atr(14)` using Wilder's RMA."""

    tr = tv_true_range(high, low, close)

    return tv_rma(tr, length)





@njit(cache=True)

def tv_supertrend(

    high: np.ndarray,

    low: np.ndarray,

    close: np.ndarray,

    atr_period: int = 10,

    multiplier: float = 3.0,

) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:

    """

    Exact TradingView `ta.supertrend(multiplier, atr_period)`.

    Returns:

      - supertrend_line: Active SuperTrend price level

      - direction: +1 for Bullish (Green / Uptrend), -1 for Bearish (Red / Downtrend)

      - final_upper_band: Ratcheted resistance band

      - final_lower_band: Ratcheted support band

    """

    n = len(close)

    atr = tv_atr(high, low, close, atr_period)

    hl2 = (high + low) / 2.0



    basic_upper = hl2 + multiplier * atr

    basic_lower = hl2 - multiplier * atr



    final_upper = np.full(n, np.nan, dtype=np.float64)

    final_lower = np.full(n, np.nan, dtype=np.float64)

    st = np.full(n, np.nan, dtype=np.float64)

    direction = np.zeros(n, dtype=np.int64)



    start_idx = atr_period - 1

    if n <= start_idx:

        return st, direction, final_upper, final_lower



    final_upper[start_idx] = basic_upper[start_idx]

    final_lower[start_idx] = basic_lower[start_idx]

    direction[start_idx] = 1

    st[start_idx] = final_lower[start_idx]



    for i in range(start_idx + 1, n):

        # 1. Ratchet Final Upper Band (can only decrease unless prior close broke above it)

        if basic_upper[i] < final_upper[i - 1] or close[i - 1] > final_upper[i - 1]:

            final_upper[i] = basic_upper[i]

        else:

            final_upper[i] = final_upper[i - 1]



        # 2. Ratchet Final Lower Band (can only increase unless prior close broke below it)

        if basic_lower[i] > final_lower[i - 1] or close[i - 1] < final_lower[i - 1]:

            final_lower[i] = basic_lower[i]

        else:

            final_lower[i] = final_lower[i - 1]



        # 3. State transition check

        prev_dir = direction[i - 1]

        if prev_dir == -1 and close[i] > final_upper[i - 1]:

            direction[i] = 1

        elif prev_dir == 1 and close[i] < final_lower[i - 1]:

            direction[i] = -1

        else:

            direction[i] = prev_dir



        st[i] = final_lower[i] if direction[i] == 1 else final_upper[i]



    return st, direction, final_upper, final_lower





@njit(cache=True)

def tv_adx_dmi(

    high: np.ndarray,

    low: np.ndarray,

    close: np.ndarray,

    di_length: int = 14,

    adx_smoothing: int = 14,

) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:

    """

    Exact TradingView `ta.dmi(di_length, adx_smoothing)` -> (plus_di, minus_di, adx).

    """

    n = len(close)

    plus_dm = np.zeros(n, dtype=np.float64)

    minus_dm = np.zeros(n, dtype=np.float64)

    plus_dm[0] = np.nan

    minus_dm[0] = np.nan



    for i in range(1, n):

        up = high[i] - high[i - 1]

        down = low[i - 1] - low[i]

        plus_dm[i] = up if (up > down and up > 0.0) else 0.0

        minus_dm[i] = down if (down > up and down > 0.0) else 0.0



    tr_rma = tv_atr(high, low, close, di_length)

    plus_rma = tv_rma(plus_dm, di_length)

    minus_rma = tv_rma(minus_dm, di_length)



    plus_di = 100.0 * (plus_rma / (tr_rma + 1e-12))

    minus_di = 100.0 * (minus_rma / (tr_rma + 1e-12))



    dx = np.full(n, np.nan, dtype=np.float64)

    for i in range(n):

        if not np.isnan(plus_di[i]) and not np.isnan(minus_di[i]):

            s = plus_di[i] + minus_di[i]

            dx[i] = 100.0 * abs(plus_di[i] - minus_di[i]) / s if s > 1e-12 else 0.0



    adx = tv_rma(dx, adx_smoothing)

    return plus_di, minus_di, adx





@njit(cache=True)

def tv_bollinger_bands(

    close: np.ndarray, length: int = 20, mult: float = 2.0

) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:

    """

    Exact TradingView `ta.bb(close, 20, 2.0)`.

    CRITICAL: Uses population standard deviation (`ddof=0`), NOT sample `ddof=1`.

    Returns: (middle_band, upper_band, lower_band, percent_b)

    """

    n = len(close)

    mid = tv_sma(close, length)

    upper = np.full(n, np.nan, dtype=np.float64)

    lower = np.full(n, np.nan, dtype=np.float64)

    pct_b = np.full(n, np.nan, dtype=np.float64)



    for i in range(length - 1, n):

        m = mid[i]

        var_acc = 0.0

        for j in range(length):

            diff = close[i - j] - m

            var_acc += diff * diff

        # Population std (divide by length, ddof=0)

        std_pop = np.sqrt(var_acc / float(length))

        upper[i] = m + mult * std_pop

        lower[i] = m - mult * std_pop

        bw = upper[i] - lower[i]

        pct_b[i] = (close[i] - lower[i]) / bw if bw > 1e-12 else 0.5



    return mid, upper, lower, pct_b





@njit(cache=True)

def tv_parabolic_sar(

    high: np.ndarray,

    low: np.ndarray,

    start_af: float = 0.02,

    inc_af: float = 0.02,

    max_af: float = 0.20,

) -> np.ndarray:

    """

    Exact TradingView `ta.sar(0.02, 0.02, 0.20)` with two-bar High/Low clamping.

    """

    n = len(high)

    sar = np.full(n, np.nan, dtype=np.float64)

    if n < 2:

        return sar



    is_uptrend = high[1] >= high[0]

    af = start_af

    ep = high[0] if is_uptrend else low[0]

    sar[0] = low[0] if is_uptrend else high[0]



    for i in range(1, n):

        prev_sar = sar[i - 1]

        next_sar = prev_sar + af * (ep - prev_sar)



        if is_uptrend:

            # Clamp SAR so it never exceeds the prior two bars' lows

            if i >= 2:

                next_sar = min(next_sar, min(low[i - 1], low[i - 2]))

            else:

                next_sar = min(next_sar, low[i - 1])



            if low[i] < next_sar:

                # Flip to Downtrend

                is_uptrend = False

                next_sar = ep

                ep = low[i]

                af = start_af

            else:

                if high[i] > ep:

                    ep = high[i]

                    af = min(max_af, af + inc_af)

        else:

            # Clamp SAR so it never drops below the prior two bars' highs

            if i >= 2:

                next_sar = max(next_sar, max(high[i - 1], high[i - 2]))

            else:

                next_sar = max(next_sar, high[i - 1])



            if high[i] > next_sar:

                # Flip to Uptrend

                is_uptrend = True

                next_sar = ep

                ep = high[i]

                af = start_af

            else:

                if low[i] < ep:

                    ep = low[i]

                    af = min(max_af, af + inc_af)



        sar[i] = next_sar

    return sar





# ============================================================================

# 4. SESSION-ANCHORED INTRADAY VWAP & INSTITUTIONAL BANDS + CPR / PIVOTS

# ============================================================================



@njit(cache=True)

def tv_session_vwap_with_bands(

    high: np.ndarray,

    low: np.ndarray,

    close: np.ndarray,

    volume: np.ndarray,

    session_day_ids: np.ndarray,  # Integer YYYYMMDD per bar (resets at 09:15 IST every morning!)

    band_mult: float = 2.0,

) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:

    """

    Exact TradingView Session-Anchored `ta.vwap(hlc3)` with Standard Deviation Bands.

    Automatically resets cumulative PV, Volume, and Variance at the start of every new trading day.

    """

    n = len(close)

    vwap = np.empty(n, dtype=np.float64)

    upper_band = np.empty(n, dtype=np.float64)

    lower_band = np.empty(n, dtype=np.float64)



    cum_pv = 0.0

    cum_vol = 0.0

    cum_pv2 = 0.0

    current_day = -1



    for i in range(n):

        day_id = session_day_ids[i]

        if day_id != current_day:

            # New 09:15 AM session reset!

            cum_pv = 0.0

            cum_vol = 0.0

            cum_pv2 = 0.0

            current_day = day_id



        tp = (high[i] + low[i] + close[i]) / 3.0

        vol = max(volume[i], 1e-9)

        cum_pv += tp * vol

        cum_vol += vol

        cum_pv2 += (tp * tp) * vol



        v = cum_pv / cum_vol

        variance = max(0.0, (cum_pv2 / cum_vol) - (v * v))

        std_dev = np.sqrt(variance)



        vwap[i] = v

        upper_band[i] = v + band_mult * std_dev

        lower_band[i] = v - band_mult * std_dev



    return vwap, upper_band, lower_band





@njit(cache=True)

def tv_central_pivot_range_cpr(

    prev_day_high: float, prev_day_low: float, prev_day_close: float

) -> Tuple[float, float, float, float, float, float, float]:

    """

    Indian F&O Traders' #1 Intraday Level Indicator: Central Pivot Range (CPR) + Floor Pivots.

    Returns: (pivot_P, bc_bottom_central, tc_top_central, r1, r2, s1, s2)

    """

    p = (prev_day_high + prev_day_low + prev_day_close) / 3.0

    bc = (prev_day_high + prev_day_low) / 2.0

    tc = (p - bc) + p

    r1 = (2.0 * p) - prev_day_low

    s1 = (2.0 * p) - prev_day_high

    r2 = p + (prev_day_high - prev_day_low)

    s2 = p - (prev_day_high - prev_day_low)

    return p, bc, tc, r1, r2, s1, s2
