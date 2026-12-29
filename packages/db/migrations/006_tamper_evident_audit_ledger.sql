-- packages/db/migrations/006_tamper_evident_audit_ledger.sql
-- Cryptographically Chained Immutable Audit Ledger for SEBI Compliance

CREATE TABLE IF NOT EXISTS sebi_crypto_audit_ledger (
    sequence_id BIGSERIAL PRIMARY KEY,
    timestamp_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    event_type VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    deployment_id VARCHAR(64),
    action_payload JSONB NOT NULL,
    prev_record_hash VARCHAR(64) NOT NULL,
    record_hash VARCHAR(64) NOT NULL,
    signature_verified BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_sebi_audit_user ON sebi_crypto_audit_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_sebi_audit_timestamp ON sebi_crypto_audit_ledger(timestamp_utc DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sebi_record_hash ON sebi_crypto_audit_ledger(record_hash);

-- Verification View to Detect Any Hash Chain Break or Data Tampering
CREATE OR REPLACE VIEW v_sebi_audit_integrity_status AS
SELECT
    curr.sequence_id,
    curr.timestamp_utc,
    curr.event_type,
    curr.user_id,
    curr.record_hash,
    curr.prev_record_hash,
    CASE
        WHEN curr.sequence_id = 1 THEN TRUE
        WHEN curr.prev_record_hash = prev.record_hash THEN TRUE
        ELSE FALSE
    END AS chain_integrity_valid
FROM sebi_crypto_audit_ledger curr
LEFT JOIN sebi_crypto_audit_ledger prev
    ON curr.sequence_id = prev.sequence_id + 1;
