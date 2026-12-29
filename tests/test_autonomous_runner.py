import asyncio
from pathlib import Path
from fastapi import FastAPI
from fastapi.testclient import TestClient

from apps.api.app.routers.autonomous_agents import router as autonomous_agents_router
from apps.api.app.services.autonomous_runner import (
    AgentSpec,
    AgentStateStore,
    AutonomousAgentRunner,
    build_default_runner,
)


def test_idempotent_persistence_across_restarts(tmp_path: Path):
    db_file = str(tmp_path / "agent_state.db")
    calls = 0

    async def job():
        nonlocal calls
        calls += 1
        return {"ok": True, "count": calls}

    runner1 = AutonomousAgentRunner(state_store=AgentStateStore(db_file))
    runner1.register(AgentSpec(name="daily_job", handler=job))

    first = asyncio.run(runner1.run_once("daily_job", idempotency_key="2026-12-29"))
    assert first["status"] == "SUCCEEDED"
    assert calls == 1
    runner1.store.close()

    # Simulate process restart with a fresh runner reading the same persistent DB
    runner2 = AutonomousAgentRunner(state_store=AgentStateStore(db_file))
    runner2.register(AgentSpec(name="daily_job", handler=job))

    second = asyncio.run(runner2.run_once("daily_job", idempotency_key="2026-12-29"))
    assert second["status"] == "SKIPPED_IDEMPOTENT"
    assert second["skipped"] is True
    assert calls == 1
    runner2.store.close()


def test_silent_failure_timeout_dead_letter_and_circuit_breaker(tmp_path: Path):
    db_file = str(tmp_path / "failures.db")
    alerts = []

    async def fake_alert(agent: str, key: str, err: str, circuit_open: bool) -> bool:
        alerts.append((agent, key, err, circuit_open))
        return True

    async def hanging_job():
        await asyncio.sleep(0.5)
        return {}

    runner = AutonomousAgentRunner(
        state_store=AgentStateStore(db_file),
        alert_fn=fake_alert,
    )
    runner.register(
        AgentSpec(
            name="hanging_job",
            handler=hanging_job,
            timeout_seconds=0.05,
            max_retries=1,
            retry_backoff_seconds=0.01,
            max_consecutive_failures=2,
        )
    )

    r1 = asyncio.run(runner.run_once("hanging_job", idempotency_key="k1"))
    assert r1["status"] == "FAILED"
    assert r1["attempts"] == 2
    assert r1["circuit_open"] is False

    r2 = asyncio.run(runner.run_once("hanging_job", idempotency_key="k2"))
    assert r2["status"] == "FAILED"
    assert r2["circuit_open"] is True

    r3 = asyncio.run(runner.run_once("hanging_job", idempotency_key="k3"))
    assert r3["status"] == "CIRCUIT_OPEN"
    assert runner.store.dead_letter_count() == 2
    assert len(alerts) == 2
    assert alerts[-1][3] is True

    assert runner.reset_circuit("hanging_job") is True
    assert runner.health["hanging_job"].circuit_open is False
    runner.store.close()


def test_default_post_market_retrospective_and_router(tmp_path: Path):
    runner = build_default_runner(
        state_store=AgentStateStore(str(tmp_path / "router_state.db"))
    )

    app = FastAPI()
    app.include_router(autonomous_agents_router)
    app.state.autonomous_runner = runner

    client = TestClient(app)
    status_resp = client.get("/api/v1/agents/status")
    assert status_resp.status_code == 200
    assert "post_market_retrospective" in status_resp.json()["agents"]

    run_resp = client.post(
        "/api/v1/agents/run/post_market_retrospective",
        json={"idempotency_key": "test-2026-12-29"},
    )
    assert run_resp.status_code == 200
    body = run_resp.json()
    assert body["status"] == "SUCCEEDED"
    assert body["result"]["report_id"].startswith("RETRO-")

    dup_resp = client.post(
        "/api/v1/agents/run/post_market_retrospective",
        json={"idempotency_key": "test-2026-12-29"},
    )
    assert dup_resp.status_code == 200
    assert dup_resp.json()["status"] == "SKIPPED_IDEMPOTENT"

    paper_resp = client.post(
        "/api/v1/agents/run/paper_strategy_executor",
        json={"idempotency_key": "paper-test-1"},
    )
    assert paper_resp.status_code == 200
    paper_body = paper_resp.json()
    assert paper_body["status"] == "SUCCEEDED"
    assert paper_body["result"]["mode"] == "PAPER"
    assert paper_body["result"]["lots"] == 5  # 10,000 max risk / 30 = 333 -> 5 lots * 65 = 325

    orders_resp = client.get("/api/v1/agents/paper-orders")
    assert orders_resp.status_code == 200
    assert orders_resp.json()["mode"] == "PAPER"
    assert len(orders_resp.json()["orders"]) == 1
    runner.store.close()
