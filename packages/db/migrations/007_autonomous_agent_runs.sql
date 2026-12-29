-- Migration 007: Autonomous Agent Persistent State & Dead-Letter Ledger
-- Ensures idempotent execution across restarts and captures silent failures.

CREATE TABLE IF NOT EXISTS autonomous_agent_runs (
    run_id BIGSERIAL PRIMARY KEY,
    agent_name TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'SKIPPED')),
    attempts INT NOT NULL DEFAULT 1,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    duration_ms DOUBLE PRECISION,
    result_summary TEXT,
    error_message TEXT,
    UNIQUE (agent_name, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_autonomous_agent_runs_agent_time
    ON autonomous_agent_runs (agent_name, started_at DESC);

CREATE TABLE IF NOT EXISTS autonomous_agent_dead_letters (
    dead_letter_id BIGSERIAL PRIMARY KEY,
    agent_name TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    error_message TEXT NOT NULL,
    alert_dispatched BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
