# packages/db/connection.py
# Production TimescaleDB & PostgreSQL 16 Connection Pool Manager
from __future__ import annotations
import os
import time
import logging
from typing import AsyncGenerator, Dict, Any, Optional
from sqlalchemy.ext.asyncio import (
    create_async_engine,
    AsyncSession,
    async_sessionmaker,
    AsyncEngine,
)
from sqlalchemy import text

logger = logging.getLogger("SigmaSpire.DB")

# Build asyncpg connection URL
RAW_DB_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://quantra_admin:SuperSecretQuantraPostgres2026!@localhost:5432/quantra_v2"
)

# Ensure postgresql+asyncpg:// scheme is used for SQLAlchemy asyncio
if RAW_DB_URL.startswith("postgresql://") and not RAW_DB_URL.startswith("postgresql+asyncpg://"):
    ASYNC_DATABASE_URL = RAW_DB_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
else:
    ASYNC_DATABASE_URL = RAW_DB_URL

_engine: Optional[AsyncEngine] = None
_session_factory: Optional[async_sessionmaker[AsyncSession]] = None


def get_async_engine() -> AsyncEngine:
    global _engine
    if _engine is None:
        _engine = create_async_engine(
            ASYNC_DATABASE_URL,
            echo=False,
            pool_size=10,
            max_overflow=20,
            pool_timeout=5,
            pool_recycle=1800,
            pool_pre_ping=True,
            connect_args={"timeout": 3.0},
        )
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    global _session_factory
    if _session_factory is None:
        engine = get_async_engine()
        _session_factory = async_sessionmaker(
            bind=engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )
    return _session_factory


async def get_db_session(user_id: Optional[str] = None) -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI Dependency for transactional AsyncSession injection.
    Enforces PostgreSQL Row-Level Security (RLS) by binding `app.current_user_id`.
    """
    factory = get_session_factory()
    async with factory() as session:
        try:
            if user_id:
                await session.execute(
                    text("SELECT set_config('app.current_user_id', :uid, true);"),
                    {"uid": str(user_id)}
                )
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


async def set_rls_user_context(session: AsyncSession, user_id: str) -> None:
    """Enforces multi-tenant isolation by setting app.current_user_id on the active session."""
    await session.execute(
        text("SELECT set_config('app.current_user_id', :uid, true);"),
        {"uid": str(user_id)}
    )


import socket

def is_db_port_open(host: str = "127.0.0.1", port: int = 5432, timeout: float = 0.5) -> bool:
    """Pre-flight socket check using connect_ex to avoid long asyncpg connect timeouts on dead ports."""
    try:
        s = socket.socket()
        s.settimeout(timeout)
        code = s.connect_ex((host, port))
        s.close()
        return code == 0
    except Exception:
        return False


async def check_timescaledb_health() -> Dict[str, Any]:
    """
    Validates live connection to TimescaleDB, verifies extensions,
    and returns pool latency metrics.
    """
    if not is_db_port_open("127.0.0.1", 5432, timeout=0.3):
        return {
            "status": "OFFLINE",
            "connected": False,
            "error": "ConnectionRefused: Port 5432 is not listening on 127.0.0.1",
            "remedy": "Start the timescaledb container via: docker compose up -d timescaledb",
        }

    t0 = time.time()
    try:
        engine = get_async_engine()
        async with engine.connect() as conn:
            res = await conn.execute(text("SELECT version(), current_database();"))
            row = res.fetchone()
            latency_ms = round((time.time() - t0) * 1000, 2)
            
            ext_res = await conn.execute(
                text("SELECT extname, extversion FROM pg_extension WHERE extname = 'timescaledb';")
            )
            timescale_ext = ext_res.fetchone()

            return {
                "status": "ONLINE",
                "connected": True,
                "database": row[1] if row else "quantra_v2",
                "server_version": row[0][:40] if row else "PostgreSQL 16",
                "timescaledb_active": bool(timescale_ext),
                "timescaledb_version": timescale_ext[1] if timescale_ext else None,
                "latency_ms": latency_ms,
            }
    except Exception as exc:
        return {
            "status": "OFFLINE",
            "connected": False,
            "error": str(exc),
            "remedy": "Start the timescaledb container via: docker compose up -d timescaledb",
        }


async def run_timescaledb_migrations() -> Dict[str, Any]:
    """
    Applies all packages/db/migrations/*.sql files sequentially against live TimescaleDB.
    """
    migrations_dir = os.path.join(os.path.dirname(__file__), "migrations")
    if not os.path.exists(migrations_dir):
        return {"success": False, "error": f"Migrations dir not found at {migrations_dir}"}

    migration_files = sorted([f for f in os.listdir(migrations_dir) if f.endswith(".sql")])
    if not migration_files:
        return {"success": False, "error": "No .sql migration files found"}

    applied = []
    try:
        engine = get_async_engine()
        async with engine.begin() as conn:
            for fname in migration_files:
                fpath = os.path.join(migrations_dir, fname)
                with open(fpath, "r", encoding="utf-8") as f:
                    sql_content = f.read()
                await conn.execute(text(sql_content))
                applied.append(fname)

        return {
            "success": True,
            "applied_migrations": applied,
            "message": f"Successfully applied {len(applied)} migrations.",
        }
    except Exception as exc:
        return {
            "success": False,
            "applied_before_failure": applied,
            "error": str(exc),
        }
