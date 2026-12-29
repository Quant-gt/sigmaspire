# apps/api/app/routers/autonomous_agents.py
# Control-plane endpoints for observing and triggering autonomous agents.

from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from apps.api.app.services.autonomous_runner import default_runner
from apps.api.app.services.paper_executor import PaperOrderLedger

router = APIRouter(prefix="/api/v1/agents", tags=["Autonomous Agents"])


class ManualTriggerRequest(BaseModel):
    idempotency_key: Optional[str] = None
    force: bool = False


def _get_runner(request: Request):
    return getattr(request.app.state, "autonomous_runner", None) or default_runner


@router.get("/status")
async def get_autonomous_agents_status(request: Request):
    """Returns loop state, circuit breakers, registered schedules, and recent runs."""
    runner = _get_runner(request)
    return runner.status_snapshot()


@router.post("/run/{agent_name}")
async def trigger_autonomous_agent(
    agent_name: str, body: Optional[ManualTriggerRequest] = None, request: Request = None
):
    """Triggers an autonomous agent idempotently (or forces re-run when force=true)."""
    runner = _get_runner(request) if request is not None else default_runner
    if agent_name not in runner.specs:
        raise HTTPException(status_code=404, detail=f"Unknown agent '{agent_name}'")
    req = body or ManualTriggerRequest()
    return await runner.run_once(
        agent_name, idempotency_key=req.idempotency_key, force=req.force
    )


@router.post("/reset/{agent_name}")
async def reset_agent_circuit_breaker(agent_name: str, request: Request):
    """Resets an OPEN circuit breaker after an operator resolves the root cause."""
    runner = _get_runner(request)
    if not runner.reset_circuit(agent_name):
        raise HTTPException(status_code=404, detail=f"Unknown agent '{agent_name}'")
    return {"agent": agent_name, "circuit_open": False, "status": "RESET"}


@router.get("/paper-orders")
async def list_autonomous_paper_orders(request: Request, limit: int = 20):
    """Returns simulated paper-mode orders executed by the autonomous agent."""
    runner = _get_runner(request)
    ledger = PaperOrderLedger(runner.store._conn)
    return {"mode": "PAPER", "orders": ledger.list_orders(limit=limit)}
