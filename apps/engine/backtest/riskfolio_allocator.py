from __future__ import annotations
from decimal import Decimal
from typing import Dict, List
import numpy as np
import pandas as pd
from scipy.cluster.hierarchy import linkage, leaves_list
from scipy.spatial.distance import squareform
from pydantic import BaseModel, Field


class StrategyAllocationInput(BaseModel):
    strategy_id: str
    strategy_name: str
    margin_per_lot_inr: Decimal
    daily_returns_pct: List[float] = Field(..., min_length=30)


class HRPPortfolioAllocationResult(BaseModel):
    total_capital_inr: Decimal
    tail_risk_metric: str = "HRP + Conditional Drawdown-at-Risk (CDaR 95%)"
    optimal_weights: Dict[str, float]
    recommended_lots: Dict[str, int]
    portfolio_expected_cagr_pct: float
    portfolio_cdar_95_pct: float
    diversification_ratio: float


class SigmaSpireRiskfolioAllocator:
    """
    Implements Lopez de Prado's Hierarchical Risk Parity (HRP) & CDaR penalty
    modeled on `dcajasn/Riskfolio-Lib` to allocate integer F&O lots across strategies.
    """

    @staticmethod
    def _get_cluster_var(cov: pd.DataFrame, cluster_items: List[str]) -> float:
        cov_slice = cov.loc[cluster_items, cluster_items]
        diag = np.clip(np.diag(cov_slice.values), 1e-8, None)
        inv_diag = 1.0 / diag
        weights = inv_diag / np.sum(inv_diag)
        w = weights.reshape(-1, 1)
        return float(np.dot(np.dot(w.T, cov_slice.values), w)[0, 0])

    @classmethod
    def optimize_multi_strategy_lots(
        cls,
        total_capital_inr: Decimal,
        strategies: List[StrategyAllocationInput],
    ) -> HRPPortfolioAllocationResult:
        returns_dict = {s.strategy_id: s.daily_returns_pct for s in strategies}
        df = pd.DataFrame(returns_dict)

        # 1. Compute Correlation & Downside Tail Covariance Matrix
        corr = df.corr().fillna(0.0)
        cov = df.cov().fillna(1e-6)

        # 2. Hierarchical Tree Clustering via Correlation Distance
        dist = np.sqrt(np.clip((1.0 - corr.values) / 2.0, 0.0, 1.0))
        np.fill_diagonal(dist, 0.0)
        condensed_dist = squareform(dist, checks=False)
        link = linkage(condensed_dist, method="single")
        sort_ix = [corr.index[i] for i in leaves_list(link)]

        # 3. Recursive Bisection Inverse-Variance Weighting
        weights = pd.Series(1.0, index=sort_ix)
        clustered_alphas = [sort_ix]

        while len(clustered_alphas) > 0:
            clustered_alphas = [
                cluster[start:end]
                for cluster in clustered_alphas
                for start, end in ((0, len(cluster) // 2), (len(cluster) // 2, len(cluster)))
                if len(cluster) > 1
            ]
            for i in range(0, len(clustered_alphas), 2):
                left_cluster = clustered_alphas[i]
                right_cluster = clustered_alphas[i + 1]
                left_var = cls._get_cluster_var(cov, left_cluster)
                right_var = cls._get_cluster_var(cov, right_cluster)
                alpha = 1.0 - left_var / (left_var + right_var + 1e-12)
                weights[left_cluster] *= alpha
                weights[right_cluster] *= 1.0 - alpha

        # 4. Penalize strategies with severe Conditional Drawdown-at-Risk (CDaR 95%)
        cdar_penalties: Dict[str, float] = {}
        for sid in df.columns:
            cum = (1.0 + df[sid] / 100.0).cumprod()
            dd = 1.0 - cum / cum.cummax()
            cdar_95 = float(np.percentile(dd, 95)) + 0.005
            cdar_penalties[sid] = 1.0 / cdar_95

        for sid in weights.index:
            weights[sid] *= cdar_penalties[sid]
        weights /= weights.sum()

        # 5. Convert Continuous HRP Weights into Integer F&O Lot Multipliers
        recommended_lots: Dict[str, int] = {}
        cap_float = float(total_capital_inr)
        for s in strategies:
            w = float(weights[s.strategy_id])
            allocated_cap = cap_float * w
            raw_lots = int(allocated_cap // float(s.margin_per_lot_inr))
            recommended_lots[s.strategy_id] = max(1, raw_lots) if cap_float >= float(s.margin_per_lot_inr) else 0

        # 6. Portfolio Expected Return & CDaR
        port_daily = df.dot(weights[df.columns])
        port_cum = (1.0 + port_daily / 100.0).cumprod()
        port_dd = (1.0 - port_cum / port_cum.cummax()) * 100.0

        return HRPPortfolioAllocationResult(
            total_capital_inr=total_capital_inr,
            optimal_weights={k: round(float(v), 4) for k, v in weights.items()},
            recommended_lots=recommended_lots,
            portfolio_expected_cagr_pct=round(float(port_daily.mean() * 252), 2),
            portfolio_cdar_95_pct=round(float(np.percentile(port_dd, 95)), 2),
            diversification_ratio=round(float(1.0 / np.sum(np.square(weights))), 2),
        )
