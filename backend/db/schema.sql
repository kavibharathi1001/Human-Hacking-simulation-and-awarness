-- Human Hacking Simulator - PostgreSQL 16 Sovereign Schema (Zero-PII Default)

CREATE TABLE IF NOT EXISTS official_sources (
    id SERIAL PRIMARY KEY,
    authority VARCHAR(160) NOT NULL,
    source_url TEXT NOT NULL UNIQUE,
    verified_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scenarios (
    id VARCHAR(64) PRIMARY KEY,
    category VARCHAR(64) NOT NULL,
    channel VARCHAR(64) NOT NULL,
    difficulty VARCHAR(24) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    payload_json JSONB NOT NULL,
    source_id INTEGER REFERENCES official_sources(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Aggregate-only resilience telemetry (DPDP Act 2023 compliant: zero PII columns)
CREATE TABLE IF NOT EXISTS anonymized_metrics (
    metric_date DATE NOT NULL DEFAULT CURRENT_DATE,
    scenario_id VARCHAR(64) NOT NULL REFERENCES scenarios(id),
    language_code VARCHAR(8) NOT NULL,
    outcome VARCHAR(32) NOT NULL CHECK (outcome IN ('spotted_safely', 'needed_hint', 'fell_for_lure')),
    total_count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (metric_date, scenario_id, language_code, outcome)
);

-- CERT-In 180-day tamper-evident security audit log (IST synchronized)
CREATE TABLE IF NOT EXISTS security_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    event_time_ist TIMESTAMPTZ NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata'),
    event_type VARCHAR(64) NOT NULL,
    route VARCHAR(128) NOT NULL,
    status_code SMALLINT NOT NULL,
    integrity_sha256 CHAR(64) NOT NULL
);
