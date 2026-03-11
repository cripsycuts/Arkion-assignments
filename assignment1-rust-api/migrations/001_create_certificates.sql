CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE certificates (
    certificate_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject        TEXT NOT NULL,
    issuer         TEXT NOT NULL,
    expiration     TIMESTAMPTZ NOT NULL,
    raw_pem        TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE san_entries (
    id             SERIAL PRIMARY KEY,
    certificate_id UUID NOT NULL REFERENCES certificates(certificate_id) ON DELETE CASCADE,
    san_type       TEXT NOT NULL,
    san_value      TEXT NOT NULL
);

CREATE INDEX idx_san_certificate_id ON san_entries(certificate_id);
CREATE INDEX idx_certificates_expiration ON certificates(expiration);
