# apps/citadel_ai/kronos_service.py
from __future__ import annotations
from typing import Literal
import numpy as np
import pandas as pd
from pydantic import BaseModel


class KronosKLineForecastResult(BaseModel):
    symbol: str
    timeframe: str
    horizon_bars: int
    sampled_trajectories: int
    expected_close_price: float
    p10_bear_kline_low: float
    p90_bull_kline_high: float
    forecasted_annualized_rv_pct: float
    current_implied_vol_pct: float
    vrp_spread_vol_pts: float
    kronos_regime_signal: Literal[
        "SELL_VEGA_VRP_RICH",
        "BUY_GAMMA_RV_EXPLOSION",
        "DIRECTIONAL_BULL_BREAKOUT",
        "DIRECTIONAL_BEAR_BREAKDOWN",
        "NEUTRAL_CONSOLIDATION",
    ]


class CitadelKronosKLineService:
    """
    Integrates `shiyu-coder/Kronos` (Foundation Model for Financial Markets).
    Loads `NeoQuasar/Kronos-Tokenizer-base` & `NeoQuasar/Kronos-small` on PyTorch/CUDA,
    with a high-speed vectorized Monte Carlo fallback for CPU deployment.
    """

    def __init__(self, device: str = "cpu"):
        self.device = device
        self._predictor = None
        try:
            from model import Kronos, KronosTokenizer, KronosPredictor  # type: ignore
            tokenizer = KronosTokenizer.from_pretrained("NeoQuasar/Kronos-Tokenizer-base")
            model = Kronos.from_pretrained("NeoQuasar/Kronos-small")
            self._predictor = KronosPredictor(model, tokenizer, device=self.device, max_context=512)
        except Exception:
            self._predictor = None

    def forecast_kline_distribution(
        self,
        symbol: str,
        ohlcv_df: pd.DataFrame,
        current_iv_pct: float,
        horizon_bars: int = 12,
        n_samples: int = 200,
    ) -> KronosKLineForecastResult:
        # 1. Normalize column names
        df = ohlcv_df.copy()
        df.columns = [str(c).lower() for c in df.columns]
        if not {"open", "high", "low", "close"}.issubset(df.columns):
            raise ValueError("Input DataFrame missing required OHLC columns")

        # 2. Ensure DatetimeIndex
        if not isinstance(df.index, pd.DatetimeIndex):
            df.index = pd.date_range(end=pd.Timestamp.now(), periods=len(df), freq="5min")

        last_close = float(df["close"].iloc[-1])

        if self._predictor is not None:
            pred_df = self._predictor.predict(
                df=df.tail(512),
                x_timestamp=df.index[-512:],
                y_timestamp=pd.date_range(start=df.index[-1], periods=horizon_bars + 1, freq="5min")[1:],
                pred_len=horizon_bars,
                T=1.0,
                top_p=0.9,
                sample_count=n_samples,
            )
            exp_close = float(pred_df["close"].iloc[-1])
            p10_low = float(pred_df["low"].min())
            p90_high = float(pred_df["high"].max())
            step_returns = pred_df["close"].pct_change().dropna().to_numpy()
        else:
            # Vectorized fallback with safe sample sizing
            lookback = min(len(df) - 1, 60)
            log_rets = np.log(df["close"] / df["close"].shift(1)).dropna().tail(lookback).to_numpy()
            hl_range = ((df["high"] - df["low"]) / df["close"]).tail(lookback).to_numpy()

            mu = float(np.mean(log_rets)) if len(log_rets) > 0 else 0.0
            sigma = float(np.std(log_rets)) + 1e-6 if len(log_rets) > 0 else 0.01

            rng = np.random.default_rng(2026)
            sim_rets = rng.normal(mu, sigma, size=(n_samples, horizon_bars))
            sim_paths = last_close * np.exp(np.cumsum(sim_rets, axis=1))

            exp_close = float(np.mean(sim_paths[:, -1]))
            avg_wick = float(np.mean(hl_range)) * last_close if len(hl_range) > 0 else 0.0
            p10_low = float(np.percentile(sim_paths[:, -1], 10)) - avg_wick
            p90_high = float(np.percentile(sim_paths[:, -1], 90)) + avg_wick
            step_returns = sim_rets.flatten()

        # Annualize 5m realized vol (NSE 75 bars/day * 252 days)
        forecast_rv_pct = float(np.std(step_returns) * np.sqrt(75.0 * 252.0) * 100.0)
        vrp_spread = current_iv_pct - forecast_rv_pct
        pct_change = (exp_close - last_close) / last_close

        # Deterministic Regime Filter
        if vrp_spread >= 3.0 and abs(pct_change) < 0.004:
            signal = "SELL_VEGA_VRP_RICH"
        elif vrp_spread <= -2.5:
            signal = "BUY_GAMMA_RV_EXPLOSION"
        elif pct_change >= 0.005:
            signal = "DIRECTIONAL_BULL_BREAKOUT"
        elif pct_change <= -0.005:
            signal = "DIRECTIONAL_BEAR_BREAKDOWN"
        else:
            signal = "NEUTRAL_CONSOLIDATION"

        return KronosKLineForecastResult(
            symbol=symbol,
            timeframe="5m",
            horizon_bars=horizon_bars,
            sampled_trajectories=n_samples,
            expected_close_price=round(exp_close, 2),
            p10_bear_kline_low=round(p10_low, 2),
            p90_bull_kline_high=round(p90_high, 2),
            forecasted_annualized_rv_pct=round(forecast_rv_pct, 2),
            current_implied_vol_pct=round(current_iv_pct, 2),
            vrp_spread_vol_pts=round(vrp_spread, 2),
            kronos_regime_signal=signal,
        )
