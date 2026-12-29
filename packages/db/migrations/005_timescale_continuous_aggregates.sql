-- packages/db/migrations/005_timescale_continuous_aggregates.sql
-- TimescaleDB Continuous Aggregates for 1-Minute and 5-Minute Candles

-- Ensure tick_data hypertable exists
CREATE TABLE IF NOT EXISTS raw_ticks (
    time TIMESTAMPTZ NOT NULL,
    symbol VARCHAR(32) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    volume INT NOT NULL
);

SELECT create_hypertable('raw_ticks', 'time', if_not_exists => TRUE);

-- 1-Minute Candle Continuous Aggregate
CREATE MATERIALIZED VIEW IF NOT EXISTS ohlcv_1m
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('1 minute', time) AS bucket,
    symbol,
    first(price, time) AS open,
    max(price) AS high,
    min(price) AS low,
    last(price, time) AS close,
    sum(volume) AS volume
FROM raw_ticks
GROUP BY bucket, symbol
WITH NO DATA;

-- 5-Minute Candle Continuous Aggregate
CREATE MATERIALIZED VIEW IF NOT EXISTS ohlcv_5m
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('5 minutes', time) AS bucket,
    symbol,
    first(price, time) AS open,
    max(price) AS high,
    min(price) AS low,
    last(price, time) AS close,
    sum(volume) AS volume
FROM raw_ticks
GROUP BY bucket, symbol
WITH NO DATA;

-- Automated Refresh Policies (Real-Time continuous materialization)
SELECT add_continuous_aggregate_policy('ohlcv_1m',
    start_offset => INTERVAL '2 hours',
    end_offset => INTERVAL '1 minute',
    schedule_interval => INTERVAL '30 seconds',
    if_not_exists => TRUE);

SELECT add_continuous_aggregate_policy('ohlcv_5m',
    start_offset => INTERVAL '4 hours',
    end_offset => INTERVAL '5 minutes',
    schedule_interval => INTERVAL '1 minute',
    if_not_exists => TRUE);
