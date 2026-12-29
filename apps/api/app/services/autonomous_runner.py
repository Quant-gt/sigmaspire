# apps/api/app/services/autonomous_runner.py
# 4-Pillar Autonomous Agent Engine:
#   1. Trigger (IST cron / interval loop + manual API trigger)
#   2. Runtime & Execution Loop (async worker registry)
#   3. Persistent State & Memory (SQLite idempotency store so work never repeats)
#   4. Guardrails & Silent-Failure Handling (timeouts, retries, circuit breaker, alerts)

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
import json
import logging
import os
import sqlite3
import time
from typing import Any, Awaitable, Callable, Dict, List, Optional
from zoneinfo import ZoneInfo

import httpx

from apps.api.app.services.paper_executor import (
    PaperOrderLedger,
    execute_paper_strategy_cycle,
)
from apps.citadel_ai.retrospective_daemon import PostMarketRetrospectiveDaemon

logger = logging.getLogger("sigmaspire.autonomous_runner")
IST = ZoneInfo("Asia/Kolkata")


@dataclass
class AgentSpec:
    """Configuration for a registered autonomous agent."""

    name: str
    handler: Callable[[], Awaitable[Dict[str, Any]]]
    description: str = ""
    interval_seconds: Optional[int] = None
    cron_ist_hour: Optional[int] = None
    cron_ist_minute: Optional[int] = None
    weekdays_only: bool = True
    timeout_seconds: float = 30.0
    max_retries: int = 2
    retry_backoff_seconds: float = 1.0
    max_consecutive_failures: int = 3
    enabled: bool = True


@dataclass
class AgentRuntimeHealth:
    consecutive_failures: int = 0
    circuit_open: bool = False
    last_status: str = "NEVER_RUN"
    last_run_at: Optional[str] = None
    last_error: Optional[str] = None


class AgentStateStore:
    """Persistent SQLite state store guaranteeing idempotent runs across restarts."""

    def __init__(self, db_path: Optional[str] = None):
        self.db_path = db_path or os.environ.get(
            "AUTONOMOUS_STATE_DB", ".sigmaspire_agent_state.db"
        )
        self._conn = sqlite3.connect(self.db_path, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._init_schema()

    def _init_schema(self) -> None:
        with self._conn:
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS agent_runs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    agent_name TEXT NOT NULL,
                    idempotency_key TEXT NOT NULL,
                    status TEXT NOT NULL,
                    attempts INTEGER NOT NULL DEFAULT 1,
                    started_at TEXT NOT NULL,
                    finished_at TEXT,
                    duration_ms REAL,
                    result_json TEXT,
                    error_message TEXT,
                    UNIQUE(agent_name, idempotency_key)
                )
                """
            )
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS agent_dead_letters (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    agent_name TEXT NOT NULL,
                    idempotency_key TEXT NOT NULL,
                    error_message TEXT NOT NULL,
                    alert_dispatched INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL
                )
                """
            )

    def has_succeeded(self, agent_name: str, idempotency_key: str) -> bool:
        row = self._conn.execute(
            "SELECT status FROM agent_runs WHERE agent_name = ? AND idempotency_key = ?",
            (agent_name, idempotency_key),
        ).fetchone()
        return row is not None and row["status"] == "SUCCEEDED"

    def record_run(
        self,
        agent_name: str,
        idempotency_key: str,
        status: str,
        attempts: int,
        started_at: str,
        finished_at: str,
        duration_ms: float,
        result: Optional[Dict[str, Any]] = None,
        error_message: Optional[str] = None,
    ) -> None:
        with self._conn:
            self._conn.execute(
                """
                INSERT INTO agent_runs (
                    agent_name, idempotency_key, status, attempts,
                    started_at, finished_at, duration_ms, result_json, error_message
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(agent_name, idempotency_key) DO UPDATE SET
                    status = excluded.status,
                    attempts = excluded.attempts,
                    started_at = excluded.started_at,
                    finished_at = excluded.finished_at,
                    duration_ms = excluded.duration_ms,
                    result_json = excluded.result_json,
                    error_message = excluded.error_message
                """,
                (
                    agent_name,
                    idempotency_key,
                    status,
                    attempts,
                    started_at,
                    finished_at,
                    duration_ms,
                    json.dumps(result) if result is not None else None,
                    error_message,
                ),
            )

    def record_dead_letter(
        self,
        agent_name: str,
        idempotency_key: str,
        error_message: str,
        alert_dispatched: bool,
    ) -> None:
        with self._conn:
            self._conn.execute(
                """
                INSERT INTO agent_dead_letters (
                    agent_name, idempotency_key, error_message, alert_dispatched, created_at
                ) VALUES (?, ?, ?, ?, ?)
                """,
                (
                    agent_name,
                    idempotency_key,
                    error_message,
                    1 if alert_dispatched else 0,
                    datetime.now(timezone.utc).isoformat(),
                ),
            )

    def list_recent_runs(self, limit: int = 20) -> List[Dict[str, Any]]:
        rows = self._conn.execute(
            """
            SELECT agent_name, idempotency_key, status, attempts,
                   started_at, finished_at, duration_ms, error_message
            FROM agent_runs ORDER BY id DESC LIMIT ?
            """,
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]

    def dead_letter_count(self) -> int:
        row = self._conn.execute("SELECT COUNT(*) AS cnt FROM agent_dead_letters").fetchone()
        return int(row["cnt"]) if row else 0

    def close(self) -> None:
        self._conn.close()


async def dispatch_failure_alert(
    agent_name: str, idempotency_key: str, error_message: str, circuit_open: bool
) -> bool:
    """Sends failure notification to Telegram or generic webhook if configured."""
    summary = (
        f"[SigmaSpire Autonomous Agent Alert]\n"
        f"Agent: {agent_name}\n"
        f"Key: {idempotency_key}\n"
        f"Circuit Breaker: {'OPEN (PAUSED)' if circuit_open else 'CLOSED'}\n"
        f"Error: {error_message[:400]}"
    )
    dispatched = False
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID")
    webhook_url = os.environ.get("ALERT_WEBHOOK_URL")

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            if bot_token and chat_id:
                resp = await client.post(
                    f"https://api.telegram.org/bot{bot_token}/sendMessage",
                    json={"chat_id": chat_id, "text": summary},
                )
                dispatched = resp.status_code < 400
            elif webhook_url:
                resp = await client.post(webhook_url, json={"text": summary})
                dispatched = resp.status_code < 400
    except Exception as exc:
        logger.warning("Alert dispatch failed for %s: %s", agent_name, exc)

    logger.error("%s", summary)
    return dispatched


class AutonomousAgentRunner:
    """Coordinates triggers, execution, idempotency, and circuit breakers."""

    def __init__(
        self,
        state_store: Optional[AgentStateStore] = None,
        tick_seconds: float = 30.0,
        alert_fn: Optional[
            Callable[[str, str, str, bool], Awaitable[bool]]
        ] = None,
    ):
        self.store = state_store or AgentStateStore()
        self.tick_seconds = tick_seconds
        self.alert_fn = alert_fn or dispatch_failure_alert
        self.specs: Dict[str, AgentSpec] = {}
        self.health: Dict[str, AgentRuntimeHealth] = {}
        self._last_interval_epoch: Dict[str, float] = {}
        self._task: Optional[asyncio.Task[None]] = None
        self._stop_event = asyncio.Event()

    def register(self, spec: AgentSpec) -> None:
        self.specs[spec.name] = spec
        self.health.setdefault(spec.name, AgentRuntimeHealth())

    def reset_circuit(self, agent_name: str) -> bool:
        if agent_name not in self.health:
            return False
        self.health[agent_name].circuit_open = False
        self.health[agent_name].consecutive_failures = 0
        self.health[agent_name].last_error = None
        return True

    def _default_idempotency_key(self, spec: AgentSpec, now_ist: datetime) -> str:
        if spec.cron_ist_hour is not None and spec.cron_ist_minute is not None:
            return f"cron:{now_ist.strftime('%Y-%m-%d')}:{spec.cron_ist_hour:02d}{spec.cron_ist_minute:02d}"
        if spec.interval_seconds:
            bucket = int(time.time() // spec.interval_seconds)
            return f"interval:{bucket}"
        return f"manual:{now_ist.strftime('%Y-%m-%dT%H:%M:%S')}"

    async def run_once(
        self,
        agent_name: str,
        idempotency_key: Optional[str] = None,
        force: bool = False,
    ) -> Dict[str, Any]:
        if agent_name not in self.specs:
            raise KeyError(f"Unknown agent: {agent_name}")

        spec = self.specs[agent_name]
        health = self.health[agent_name]
        now_ist = datetime.now(IST)
        key = idempotency_key or self._default_idempotency_key(spec, now_ist)

        if health.circuit_open and not force:
            return {
                "agent": agent_name,
                "idempotency_key": key,
                "status": "CIRCUIT_OPEN",
                "skipped": True,
            }

        if not force and self.store.has_succeeded(agent_name, key):
            return {
                "agent": agent_name,
                "idempotency_key": key,
                "status": "SKIPPED_IDEMPOTENT",
                "skipped": True,
            }

        started_iso = datetime.now(timezone.utc).isoformat()
        t0 = time.perf_counter()
        attempts = 0
        last_err: Optional[str] = None

        for attempt in range(1, spec.max_retries + 2):
            attempts = attempt
            try:
                result = await asyncio.wait_for(
                    spec.handler(), timeout=spec.timeout_seconds
                )
                duration_ms = (time.perf_counter() - t0) * 1000.0
                finished_iso = datetime.now(timezone.utc).isoformat()

                self.store.record_run(
                    agent_name=agent_name,
                    idempotency_key=key,
                    status="SUCCEEDED",
                    attempts=attempts,
                    started_at=started_iso,
                    finished_at=finished_iso,
                    duration_ms=duration_ms,
                    result=result,
                )
                health.consecutive_failures = 0
                health.circuit_open = False
                health.last_status = "SUCCEEDED"
                health.last_run_at = finished_iso
                health.last_error = None
                return {
                    "agent": agent_name,
                    "idempotency_key": key,
                    "status": "SUCCEEDED",
                    "attempts": attempts,
                    "duration_ms": round(duration_ms, 2),
                    "result": result,
                }
            except Exception as exc:
                last_err = f"{type(exc).__name__}: {exc}"
                if attempt <= spec.max_retries:
                    await asyncio.sleep(spec.retry_backoff_seconds * attempt)

        duration_ms = (time.perf_counter() - t0) * 1000.0
        finished_iso = datetime.now(timezone.utc).isoformat()
        health.consecutive_failures += 1
        if health.consecutive_failures >= spec.max_consecutive_failures:
            health.circuit_open = True
        health.last_status = "FAILED"
        health.last_run_at = finished_iso
        health.last_error = last_err

        self.store.record_run(
            agent_name=agent_name,
            idempotency_key=key,
            status="FAILED",
            attempts=attempts,
            started_at=started_iso,
            finished_at=finished_iso,
            duration_ms=duration_ms,
            error_message=last_err,
        )
        alerted = await self.alert_fn(
            agent_name, key, last_err or "Unknown error", health.circuit_open
        )
        self.store.record_dead_letter(
            agent_name=agent_name,
            idempotency_key=key,
            error_message=last_err or "Unknown error",
            alert_dispatched=alerted,
        )
        return {
            "agent": agent_name,
            "idempotency_key": key,
            "status": "FAILED",
            "attempts": attempts,
            "circuit_open": health.circuit_open,
            "error": last_err,
        }

    def _is_due(self, spec: AgentSpec, now_ist: datetime, now_epoch: float) -> bool:
        if not spec.enabled:
            return False
        if self.health[spec.name].circuit_open:
            return False

        if spec.cron_ist_hour is not None and spec.cron_ist_minute is not None:
            if spec.weekdays_only and now_ist.weekday() >= 5:
                return False
            scheduled_today = now_ist.replace(
                hour=spec.cron_ist_hour,
                minute=spec.cron_ist_minute,
                second=0,
                microsecond=0,
            )
            # Trigger within a 15-minute catch-up window after scheduled IST time
            if scheduled_today <= now_ist <= scheduled_today + timedelta(minutes=15):
                key = self._default_idempotency_key(spec, now_ist)
                return not self.store.has_succeeded(spec.name, key)
            return False

        if spec.interval_seconds is not None:
            last = self._last_interval_epoch.get(spec.name, 0.0)
            if now_epoch - last >= spec.interval_seconds:
                self._last_interval_epoch[spec.name] = now_epoch
                return True
        return False

    async def tick(self) -> List[Dict[str, Any]]:
        now_ist = datetime.now(IST)
        now_epoch = time.time()
        outcomes: List[Dict[str, Any]] = []
        for spec in list(self.specs.values()):
            if self._is_due(spec, now_ist, now_epoch):
                outcomes.append(await self.run_once(spec.name))
        return outcomes

    async def _loop(self) -> None:
        while not self._stop_event.is_set():
            try:
                await self.tick()
            except Exception as exc:
                logger.exception("Autonomous loop tick failed: %s", exc)
            try:
                await asyncio.wait_for(
                    self._stop_event.wait(), timeout=self.tick_seconds
                )
            except asyncio.TimeoutError:
                continue

    def start(self) -> None:
        if self._task is None or self._task.done():
            self._stop_event.clear()
            self._task = asyncio.create_task(self._loop(), name="autonomous-agent-loop")

    async def stop(self) -> None:
        self._stop_event.set()
        if self._task is not None:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
            self._task = None

    def status_snapshot(self) -> Dict[str, Any]:
        return {
            "loop_running": self._task is not None and not self._task.done(),
            "dead_letter_count": self.store.dead_letter_count(),
            "agents": {
                name: {
                    "description": spec.description,
                    "enabled": spec.enabled,
                    "schedule": (
                        f"{spec.cron_ist_hour:02d}:{spec.cron_ist_minute:02d} IST"
                        if spec.cron_ist_hour is not None and spec.cron_ist_minute is not None
                        else f"every {spec.interval_seconds}s"
                        if spec.interval_seconds
                        else "manual"
                    ),
                    "circuit_open": self.health[name].circuit_open,
                    "consecutive_failures": self.health[name].consecutive_failures,
                    "last_status": self.health[name].last_status,
                    "last_run_at": self.health[name].last_run_at,
                    "last_error": self.health[name].last_error,
                }
                for name, spec in self.specs.items()
            },
            "recent_runs": self.store.list_recent_runs(limit=15),
        }


async def _run_post_market_retrospective() -> Dict[str, Any]:
    report = PostMarketRetrospectiveDaemon.generate_daily_retrospective(fills=[])
    return {
        "report_id": report.report_id,
        "trading_date_ist": report.trading_date_ist,
        "total_trades_executed": report.total_trades_executed,
        "net_realized_pnl_inr": report.net_realized_pnl_inr,
    }


async def _run_system_health_watchdog() -> Dict[str, Any]:
    from packages.db.connection import check_timescaledb_health

    db_health = await check_timescaledb_health()
    return {"database": db_health, "checked_at_ist": datetime.now(IST).isoformat()}


def build_default_runner(
    state_store: Optional[AgentStateStore] = None,
) -> AutonomousAgentRunner:
    runner = AutonomousAgentRunner(state_store=state_store, tick_seconds=30.0)

    async def _run_paper_executor() -> Dict[str, Any]:
        return await execute_paper_strategy_cycle(
            ledger=PaperOrderLedger(runner.store._conn),
            enforce_market_hours=False,
        )

    runner.register(
        AgentSpec(
            name="post_market_retrospective",
            description="15:35 IST NSE/BSE post-market fill & Section 44AB reconciliation",
            handler=_run_post_market_retrospective,
            cron_ist_hour=15,
            cron_ist_minute=35,
            weekdays_only=True,
            timeout_seconds=30.0,
            max_retries=2,
            max_consecutive_failures=3,
        )
    )
    runner.register(
        AgentSpec(
            name="system_health_watchdog",
            description="Periodic DB & control-plane health check with alert on failure",
            handler=_run_system_health_watchdog,
            interval_seconds=300,
            timeout_seconds=15.0,
            max_retries=1,
            max_consecutive_failures=3,
        )
    )
    runner.register(
        AgentSpec(
            name="paper_strategy_executor",
            description="Autonomous PAPER-MODE strategy sizer & MPP order simulator (no live orders)",
            handler=_run_paper_executor,
            interval_seconds=300,
            timeout_seconds=15.0,
            max_retries=1,
            max_consecutive_failures=3,
        )
    )
    return runner


default_runner = build_default_runner()
