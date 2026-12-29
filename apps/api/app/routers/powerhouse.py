from __future__ import annotations
from datetime import date
from typing import List
import numpy as np
import pandas as pd
import polars as pl
from fastapi import APIRouter, Depends

from apps.api.app.core.hrp_portfolio_allocator import (
    SigmaSpireRiskfolioAllocator,
    StrategyAllocationInput,
    HRPPortfolioAllocationResult,
)
from apps.api.app.core.quantstats_tearsheet import (
    SigmaSpireQuantStatsEngine,
    QuantStatsInstitutionalTearSheet,
)
from apps.api.app.routers.super_admin import _verify_staff_token
from apps.citadel_ai.kronos_kline_forecaster import (
    CitadelKronosKLineService,
    KronosKLineForecastResult,
)
from apps.citadel_ai.timesfm_quantile_cones import (
    SigmaSpireTimesFM3Engine,
    TimesFMQuantileConeResponse,
)
from apps.citadel_ai.rd_agent_qlib_factory import (
    CitadelRDAgentQlibFactory,
    EvolvedAlphaFactorReport,
)
from apps.engine.adapters.openalgo_rosetta import (
    OpenAlgoCanonicalContract,
    OpenAlgoSymbolRosetta,
    SupportedIndianBroker,
)

router = APIRouter(prefix="/api/v1/powerhouse", tags=["SigmaSpire 13-Repo Powerhouse Suite"])

_kronos_service = CitadelKronosKLineService()
_timesfm_service = SigmaSpireTimesFM3Engine()


# --- 1. OPENALGO 35-BROKER SYMBOL ROSETTA ENDPOINT (PUBLIC SAAS) ---
@router.get("/openalgo/translate-symbol")
async def translate_nse_symbol_across_brokers(
    underlying: str = "NIFTY",
    expiry_iso: str = "2026-11-12",
    strike: int = 24500,
    instrument_type: str = "CE",
):
    contract = OpenAlgoCanonicalContract(
        underlying=underlying,
        expiry=date.fromisoformat(expiry_iso),
        strike=strike,
        instrument_type=instrument_type,  # type: ignore
        exchange="NFO",
    )
    brokers: List[SupportedIndianBroker] = [
        "ZERODHA", "DHAN", "ANGELONE", "FYERS", "UPSTOX",
        "ICICI_BREEZE", "KOTAK_NEO", "SHOONYA", "FLATTRADE", "FIVEPAISA",
    ]
    return {
        "openalgo_canonical": contract.openalgo_symbol,
        "broker_translations": {
            b: OpenAlgoSymbolRosetta.to_broker_symbol(contract, b) for b in brokers
        },
    }


# --- 2. RISKFOLIO-LIB HRP & CDaR LOT OPTIMIZER (PUBLIC SAAS) ---
@router.post("/riskfolio/optimize-lots", response_model=HRPPortfolioAllocationResult)
async def optimize_portfolio_lots_hrp(
    total_capital_inr: float,
    strategies: List[StrategyAllocationInput],
):
    from decimal import Decimal
    return SigmaSpireRiskfolioAllocator.optimize_multi_strategy_lots(
        total_capital_inr=Decimal(str(total_capital_inr)),
        strategies=strategies,
    )


# --- 3. QUANTSTATS CRYPTOGRAPHIC TEAR SHEET (PUBLIC SAAS) ---
@router.post("/quantstats/tearsheet", response_model=QuantStatsInstitutionalTearSheet)
async def build_verified_quantstats_tearsheet(
    strategy_id: str,
    ast_sha256_hash: str,
    dates: List[str],
    daily_net_returns_pct: List[float],
):
    return SigmaSpireQuantStatsEngine.generate_verified_tearsheet(
        strategy_id=strategy_id,
        ast_sha256_hash=ast_sha256_hash,
        dates=dates,
        daily_net_returns_pct=daily_net_returns_pct,
    )


# --- 4. GOOGLE TIMESFM 3.0 PROBABILITY CONES (OPTIONS LAB + CITADEL) ---
@router.post("/timesfm/probability-cone", response_model=TimesFMQuantileConeResponse)
async def compute_timesfm_intraday_cone(
    symbol: str,
    recent_spot_prices: List[float],
    horizon_bars: int = 12,
    strike_step: int = 50,
):
    arr = np.array(recent_spot_prices, dtype=np.float32)
    return _timesfm_service.forecast_probability_cone(
        symbol=symbol,
        spot_history=arr,
        horizon=horizon_bars,
        strike_step=strike_step,
    )


# --- 5. KRONOS K-LINE FOUNDATION MODEL (CITADEL STAFF-ONLY) ---
@router.post("/citadel/kronos-forecast", response_model=KronosKLineForecastResult)
async def run_citadel_kronos_kline_model(
    symbol: str = "NIFTY",
    current_iv_pct: float = 14.2,
    _staff: str = Depends(_verify_staff_token),
):
    # Hydrate latest 120 5m bars from TimescaleDB in production
    idx = pd.date_range("2026-11-06 09:15:00", periods=120, freq="5min")
    base = 24400.0 + np.cumsum(np.random.normal(0, 8, size=120))
    df = pd.DataFrame(
        {
            "open": base,
            "high": base + 12.0,
            "low": base - 12.0,
            "close": base + 2.0,
            "volume": np.random.randint(10000, 90000, size=120),
            "amount": base * 50000.0,
        },
        index=idx,
    )
    return _kronos_service.forecast_kline_distribution(
        symbol=symbol,
        ohlcv_df=df,
        current_iv_pct=current_iv_pct,
    )


# --- 6. MICROSOFT QLIB + RD-AGENT AUTONOMOUS ALPHA MINER (CITADEL STAFF-ONLY) ---
@router.post("/citadel/rd-agent-evolve", response_model=List[EvolvedAlphaFactorReport])
async def run_citadel_rd_agent_qlib_loop(
    _staff: str = Depends(_verify_staff_token),
):
    n = 500
    rng = np.random.default_rng(42)
    closes = 24400.0 + np.cumsum(rng.normal(0, 10, size=n))
    panel = pl.DataFrame(
        {
            "timestamp": np.arange(n),
            "symbol": ["NIFTY"] * n,
            "close": closes,
            "high": closes + rng.uniform(5, 25, size=n),
            "low": closes - rng.uniform(5, 25, size=n),
            "vwap": closes + rng.normal(0, 6, size=n),
            "volume": rng.integers(10000, 150000, size=n),
            "forward_return_12b": rng.normal(0.0002, 0.004, size=n),
        }
    )
    return CitadelRDAgentQlibFactory.execute_autonomous_evolution_cycle(panel)
