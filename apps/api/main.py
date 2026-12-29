# apps/api/main.py
# SigmaSpire Control Plane API Root

from contextlib import asynccontextmanager
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import redis.asyncio as redis

from apps.api.app.routers.auth import router as auth_router
from apps.api.app.routers.backtest import router as backtest_router
from apps.api.app.routers.deployments import router as deployments_router
from apps.api.app.routers.marketplace import router as marketplace_router
from apps.api.app.routers.risk import router as risk_router
from apps.api.app.routers.scanner import router as scanner_router
from apps.api.app.routers.ai_copilot import router as ai_copilot_router
from apps.api.app.routers.vibe import router as vibe_router
from apps.api.app.routers.super_admin import router as super_admin_router
from apps.api.app.routers.citadel import router as citadel_router
from apps.api.app.routers.citadel_agentops import router as citadel_agentops_router
from apps.api.app.routers.citadel_founder_skill import router as citadel_founder_skill_router
from apps.api.app.routers.bloomberg_terminal import router as bloomberg_terminal_router
from apps.api.app.routers.openbb_workspace import router as openbb_workspace_router
from apps.api.app.routers.moats import router as moats_router
from apps.api.app.routers.kyc import router as kyc_router
from apps.api.app.routers.broker_auth import router as broker_auth_router
from apps.api.app.routers.billing import router as billing_router
from apps.api.app.routers.interactive_oob_bot import router as telegram_bot_router
from apps.api.app.routers.secops_audit import router as secops_audit_router
from apps.api.app.routers.autonomous_agents import router as autonomous_agents_router
from apps.api.app.routers.aviary_citadel import router as aviary_citadel_router
from apps.api.app.services.autonomous_runner import default_runner
from apps.api.app.routers import us_filings_edge
from apps.api.app.routers import powerhouse
from apps.api.app.middleware.sebi_guards import SEBIComplianceMiddleware
from packages.db.connection import check_timescaledb_health, run_timescaledb_migrations


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup 1: Initialize shared Redis connection pool
    redis_url = os.environ.get("REDIS_URL", "redis://localhost:6379/0")
    app.state.redis = redis.from_url(redis_url, decode_responses=False)
    
    # Startup 2 (Web Dev Performance Employee): Pre-warm Numba JIT kernels for 0ms cold-start latency
    try:
        import numpy as np
        from apps.api.app.services.moats import _compute_l2_book_walk_numba, _cusum_negative_drift_detector_numba
        _compute_l2_book_walk_numba(np.array([24500.0, 24501.0], dtype=np.float64), np.array([100, 100], dtype=np.int64), 50)
        _cusum_negative_drift_detector_numba(np.array([0.45, -0.20], dtype=np.float64), 0.45)
    except Exception:
        pass

    # Startup 3: Start 4-pillar autonomous agent loop (unless disabled for unit tests)
    app.state.autonomous_runner = default_runner
    if os.environ.get("DISABLE_AUTONOMOUS_LOOP", "0") != "1":
        default_runner.start()

    yield
    # Shutdown: Stop autonomous agent loop and close Redis connection pool
    await default_runner.stop()
    await app.state.redis.aclose()


app = FastAPI(
    title="SigmaSpire Control Plane API",
    description="Enterprise Algorithmic Trading & Strategy Automation SaaS for Indian Capital Markets (NSE/BSE).",
    version="2.0.0",
    lifespan=lifespan
)

# CORS Middleware for Next.js 15 Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://app.sigmaspire.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SEBI 2026 Compliance Middleware (Kill Switch, 9-OPS, 16:05 IST Session Expiry)
app.add_middleware(SEBIComplianceMiddleware)

# Mount Modular Routers
app.include_router(auth_router)
app.include_router(risk_router)
app.include_router(backtest_router)
app.include_router(scanner_router)
app.include_router(deployments_router)
app.include_router(marketplace_router)
app.include_router(ai_copilot_router)
app.include_router(vibe_router)
app.include_router(super_admin_router)
app.include_router(citadel_router)
app.include_router(citadel_agentops_router)
app.include_router(citadel_founder_skill_router)
app.include_router(bloomberg_terminal_router)
app.include_router(openbb_workspace_router)
app.include_router(moats_router)
app.include_router(telegram_bot_router)
app.include_router(secops_audit_router)
app.include_router(autonomous_agents_router)
app.include_router(aviary_citadel_router)
app.include_router(kyc_router)
app.include_router(broker_auth_router)
app.include_router(billing_router)
app.include_router(us_filings_edge.router)
app.include_router(powerhouse.router)


@app.get("/health", tags=["System Health"])
async def health_check():
    db_health = await check_timescaledb_health()
    return {
        "status": "HEALTHY",
        "service": "SigmaSpire Control Plane",
        "sebiComplianceEngine": "ACTIVE",
        "version": "2.0.0",
        "database": db_health,
    }


@app.post("/api/v1/system/db-migrate", tags=["System Health"])
async def trigger_db_migrations():
    """Applies TimescaleDB SQL migrations from packages/db/migrations/."""
    result = await run_timescaledb_migrations()
    return result


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
