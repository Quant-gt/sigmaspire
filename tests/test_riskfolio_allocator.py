from decimal import Decimal
import numpy as np
import sys
import os

sys.path.insert(0, os.path.abspath("."))
from apps.engine.backtest.riskfolio_allocator import (
    SigmaSpireRiskfolioAllocator,
    StrategyAllocationInput,
)

def test_hrp_lot_allocation():
    np.random.seed(42)
    # 3 strategies with 60 days of returns
    # Strat 1: Trend following (volatile, higher return)
    # Strat 2: Mean reversion (uncorrelated)
    # Strat 3: Short theta / Iron Condor (steady, occasional left tail)
    r1 = list(np.random.normal(0.15, 1.2, 60))
    r2 = list(np.random.normal(0.08, 0.6, 60))
    r3 = list(np.random.normal(0.12, 0.4, 60))

    strat1 = StrategyAllocationInput(
        strategy_id="ST_01_TREND",
        strategy_name="Nifty 15m Supertrend",
        margin_per_lot_inr=Decimal("120000.00"),
        daily_returns_pct=r1,
    )
    strat2 = StrategyAllocationInput(
        strategy_id="ST_02_REVERSION",
        strategy_name="BankNifty RSI Mean Reversion",
        margin_per_lot_inr=Decimal("110000.00"),
        daily_returns_pct=r2,
    )
    strat3 = StrategyAllocationInput(
        strategy_id="ST_03_CONDOR",
        strategy_name="Nifty Weekly Iron Condor",
        margin_per_lot_inr=Decimal("60000.00"),
        daily_returns_pct=r3,
    )

    total_cap = Decimal("2500000.00")  # 25 Lakhs
    result = SigmaSpireRiskfolioAllocator.optimize_multi_strategy_lots(
        total_capital_inr=total_cap,
        strategies=[strat1, strat2, strat3],
    )

    assert result.total_capital_inr == total_cap
    assert len(result.optimal_weights) == 3
    assert abs(sum(result.optimal_weights.values()) - 1.0) < 0.05
    assert result.diversification_ratio > 1.0
    for sid, lots in result.recommended_lots.items():
        assert lots >= 1
    print(f"[PASS] Weights: {result.optimal_weights}")
    print(f"[PASS] Recommended Lots: {result.recommended_lots}")
    print(f"[PASS] Portfolio Expected CAGR: {result.portfolio_expected_cagr_pct}%, CDaR(95%): {result.portfolio_cdar_95_pct}%")

if __name__ == "__main__":
    test_hrp_lot_allocation()
