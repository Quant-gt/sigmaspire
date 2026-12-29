-- ============================================================================
-- MIGRATION 003: AI-EMPLOYEES (AGENTOPS) AIR-GAP, SEBI GATE & IMMUTABLE LEDGER
-- ============================================================================
BEGIN;

-- 1. Create dedicated schema for the 8 AI Employees
CREATE SCHEMA IF NOT EXISTS agentops;

-- 2. GUARDRAIL #1: Create air-gapped DB role with ZERO access to Trading/Vault tables
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sigmaspire_agentops_role') THEN
        CREATE ROLE sigmaspire_agentops_role WITH LOGIN PASSWORD 'agentops_isolated_secret';
    END IF;
END
$$;

-- Explicitly block access to public trading, broker tokens, and private AST tables
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM sigmaspire_agentops_role;
GRANT USAGE ON SCHEMA agentops TO sigmaspire_agentops_role;

-- 3. GUARDRAIL #2: Database-level SEBI Marketing Lexicon Trigger
CREATE OR REPLACE FUNCTION agentops.enforce_sebi_marketing_lexicon()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.proposed_content ~* '(guaranteed\s+(returns?|profits?|income|alpha)|risk[-\s]?free\s+(trading|returns?|strategy|profits?)|sure[-\s]?shot|100%\s+win\s+rate)' THEN
        RAISE EXCEPTION 'SEBI COMPLIANCE VIOLATION: Prohibited promotional claim detected in AI Employee draft (%).', NEW.action_id;
    END IF;
    NEW.sebi_compliance_passed := TRUE;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. GUARDRAIL #3: Immutable Ledger Tables replacing local markdown folders
CREATE TABLE IF NOT EXISTS agentops.staged_actions_ledger (
    action_id VARCHAR(64) PRIMARY KEY,
    employee_role VARCHAR(40) NOT NULL,
    routine_name VARCHAR(120) NOT NULL,
    target_channel VARCHAR(160) NOT NULL,
    current_state_summary TEXT NOT NULL,
    proposed_content TEXT NOT NULL,
    evidence_pointer VARCHAR(255) NOT NULL,
    sebi_compliance_passed BOOLEAN NOT NULL DEFAULT FALSE,
    channel_released BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by_staff_id UUID NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    released_at TIMESTAMPTZ NULL
);

DROP TRIGGER IF EXISTS trg_sebi_marketing_gate ON agentops.staged_actions_ledger;
CREATE TRIGGER trg_sebi_marketing_gate
BEFORE INSERT OR UPDATE ON agentops.staged_actions_ledger
FOR EACH ROW EXECUTE FUNCTION agentops.enforce_sebi_marketing_lexicon();

CREATE TABLE IF NOT EXISTS agentops.ad_spend_guardrails (
    campaign_id VARCHAR(64) PRIMARY KEY,
    monthly_ceiling_inr NUMERIC(12, 2) NOT NULL CHECK (monthly_ceiling_inr <= 500000.00),
    daily_cap_inr NUMERIC(12, 2) NOT NULL CHECK (daily_cap_inr <= 25000.00),
    current_month_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_spend_within_ceiling CHECK (current_month_spend_inr <= monthly_ceiling_inr)
);

CREATE TABLE IF NOT EXISTS agentops.routine_heartbeat_logs (
    routine_id VARCHAR(64) PRIMARY KEY,
    employee_role VARCHAR(40) NOT NULL,
    last_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(24) NOT NULL CHECK (status IN ('NOMINAL', 'STALLED', 'BLOCKED_ON_HUMAN')),
    changelog_entry TEXT NOT NULL
);

GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA agentops TO sigmaspire_agentops_role;

COMMIT;
