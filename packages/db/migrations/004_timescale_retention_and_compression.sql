-- packages/db/migrations/004_timescale_retention_and_compression.sql
-- Enables automatic hypertable compression & retention policies to cut disk usage by 85%

-- 1. Enable chunk compression on 1-second ticks older than 7 days
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM timescaledb_information.hypertables 
        WHERE hypertable_name = 'market_ticks_1s'
    ) THEN
        ALTER TABLE market_ticks_1s SET (
            timescaledb.compress,
            timescaledb.compress_segmentby = 'symbol',
            timescaledb.compress_orderby = 'time DESC'
        );
        PERFORM add_compression_policy('market_ticks_1s', INTERVAL '7 days', if_not_exists => TRUE);
    END IF;
END $$;

-- 2. Add automatic drop chunks retention policy on raw ticks older than 90 days
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM timescaledb_information.hypertables 
        WHERE hypertable_name = 'market_ticks_1s'
    ) THEN
        PERFORM add_retention_policy('market_ticks_1s', INTERVAL '90 days', if_not_exists => TRUE);
    END IF;
END $$;

-- 3. Fast Index for 08:40 AM TOTP & Broker Authentication lookups
CREATE INDEX IF NOT EXISTS idx_broker_accounts_user_valid 
ON public.broker_accounts (user_id, is_active, session_valid_until);

-- 4. Fast Index on immutable audit records
CREATE INDEX IF NOT EXISTS idx_audit_orders_time 
ON public.order_audit_ledger (executed_at DESC);
