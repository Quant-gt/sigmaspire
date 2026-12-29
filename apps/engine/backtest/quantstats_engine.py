from __future__ import annotations
import hashlib
import json
from typing import Dict, List
import numpy as np
import pandas as pd
from scipy.stats import norm, skew, kurtosis
from pydantic import BaseModel


class QuantStatsInstitutionalTearSheet(BaseModel):
    strategy_id: str
    ast_sha256_hash: str
    tearsheet_verification_hash: str
    cagr_pct: float
    sharpe_ratio: float
    probabilistic_sharpe_ratio_pct: float
    sortino_ratio: float
    calmar_ratio: float
    omega_ratio: float
    max_drawdown_pct: float
    longest_dd_days: int
    ulcer_index: float
    tail_ratio: float
    payoff_ratio: float
    profit_factor: float
    kelly_criterion_pct: float
    value_at_risk_95_pct: float
    conditional_var_cvar_95_pct: float
    skewness: float
    kurtosis_val: float
    monthly_returns_matrix: Dict[str, Dict[str, float]]


class SigmaSpireQuantStatsEngine:
    """
    Computes the full `ranaroussi/quantstats` institutional metric suite over post-STT/GST
    daily return series and cryptographically signs the resulting tear sheet.
    """

    @staticmethod
    def generate_verified_tearsheet(
        strategy_id: str,
        ast_sha256_hash: str,
        dates: List[str],
        daily_net_returns_pct: List[float],
        risk_free_rate_annual: float = 0.068,
    ) -> QuantStatsInstitutionalTearSheet:
        s = pd.Series(daily_net_returns_pct, index=pd.to_datetime(dates)) / 100.0
        n = len(s)
        rf_daily = risk_free_rate_annual / 252.0
        excess = s - rf_daily

        # 1. Cumulative & Drawdown Curve
        cum = (1.0 + s).cumprod()
        peak = cum.cummax()
        dd = (cum / peak) - 1.0
        max_dd = float(dd.min())

        # Longest drawdown duration
        is_dd = dd < 0
        dd_groups = (~is_dd).cumsum()
        longest_dd = int(is_dd.groupby(dd_groups).sum().max()) if len(s) > 0 else 0

        # 2. Sharpe, Sortino, Calmar, Omega, Ulcer Index
        mean_ex = float(excess.mean())
        std_all = float(s.std(ddof=1)) + 1e-9
        downside = s[s < 0]
        std_down = float(downside.std(ddof=1)) + 1e-9 if len(downside) > 0 else 1e-9

        sharpe = (mean_ex / std_all) * np.sqrt(252.0)
        sortino = (mean_ex / std_down) * np.sqrt(252.0)
        total_years = max(n / 252.0, 0.1)
        cagr = float(cum.iloc[-1] ** (1.0 / total_years) - 1.0) if cum.iloc[-1] > 0 else -1.0
        calmar = cagr / abs(max_dd) if max_dd < 0 else 0.0

        gains_sum = float(s[s > rf_daily].sum())
        losses_sum = abs(float(s[s < rf_daily].sum())) + 1e-9
        omega = gains_sum / losses_sum
        ulcer_index = float(np.sqrt(np.mean(np.square(dd.values * 100.0))))

        # 3. Probabilistic Sharpe Ratio (PSR - Bailey & Lopez de Prado)
        sk = float(skew(s.values)) if n > 3 else 0.0
        kt = float(kurtosis(s.values, fisher=False)) if n > 3 else 3.0
        sr_non_ann = mean_ex / std_all
        psr_denom = np.sqrt(max(1e-9, 1.0 - sk * sr_non_ann + ((kt - 1.0) / 4.0) * (sr_non_ann**2)))
        psr = float(norm.cdf((sr_non_ann * np.sqrt(max(1, n - 1))) / psr_denom)) * 100.0

        # 4. Tail Ratio, Payoff Ratio, Profit Factor, Kelly, VaR, CVaR
        p95 = abs(float(np.percentile(s, 95)))
        p05 = abs(float(np.percentile(s, 5))) + 1e-9
        tail_ratio = p95 / p05

        wins = s[s > 0]
        losses = s[s < 0]
        win_rate = len(wins) / max(1, n)
        avg_win = float(wins.mean()) if len(wins) > 0 else 0.0
        avg_loss = abs(float(losses.mean())) if len(losses) > 0 else 1e-9
        payoff = avg_win / avg_loss
        profit_factor = float(wins.sum()) / (abs(float(losses.sum())) + 1e-9)
        kelly = max(0.0, (win_rate - ((1.0 - win_rate) / (payoff + 1e-9)))) * 100.0

        var_95 = float(np.percentile(s, 5)) * 100.0
        cvar_95 = float(s[s <= np.percentile(s, 5)].mean()) * 100.0 if len(losses) > 0 else var_95

        # 5. Monthly Return Matrix
        monthly = s.resample("ME").apply(lambda x: float((1.0 + x).prod() - 1.0) * 100.0)
        monthly_matrix: Dict[str, Dict[str, float]] = {}
        for dt, val in monthly.items():
            yr = str(dt.year)
            mo = dt.strftime("%b").upper()
            monthly_matrix.setdefault(yr, {})[mo] = round(val, 2)

        payload = {
            "strategy_id": strategy_id,
            "ast_sha256_hash": ast_sha256_hash,
            "cagr_pct": round(cagr * 100.0, 2),
            "sharpe_ratio": round(float(sharpe), 2),
            "probabilistic_sharpe_ratio_pct": round(psr, 2),
            "sortino_ratio": round(float(sortino), 2),
            "calmar_ratio": round(float(calmar), 2),
            "omega_ratio": round(float(omega), 2),
            "max_drawdown_pct": round(max_dd * 100.0, 2),
            "longest_dd_days": longest_dd,
            "ulcer_index": round(ulcer_index, 2),
            "tail_ratio": round(tail_ratio, 2),
            "payoff_ratio": round(payoff, 2),
            "profit_factor": round(profit_factor, 2),
            "kelly_criterion_pct": round(kelly, 2),
            "value_at_risk_95_pct": round(var_95, 2),
            "conditional_var_cvar_95_pct": round(cvar_95, 2),
            "skewness": round(sk, 2),
            "kurtosis_val": round(kt, 2),
            "monthly_returns_matrix": monthly_matrix,
        }
        sig_hash = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()

        return QuantStatsInstitutionalTearSheet(
            tearsheet_verification_hash=sig_hash,
            **payload,
        )
