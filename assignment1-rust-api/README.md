# Assignment 1 - Certificate Management API (Rust Microservice)

A minimal Rust microservice for managing TLS/X.509 certificate metadata, built with Axum, SQLx, and PostgreSQL.

## Tech Stack

- **Language:** Rust (edition 2021)
- **Framework:** Axum 0.8 (async)
- **Database:** PostgreSQL 16 with SQLx (runtime query checks)
- **Containerization:** Docker (multi-stage build, non-root user)

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/certificates` | Create a certificate with SAN entries |
| `GET` | `/certificates` | List certificates (paginated) |
| `GET` | `/certificates/:id` | Get a certificate by UUID |

### POST /certificates

```bash
curl -X POST http://localhost:8080/certificates \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "CN=api.example.com",
    "issuer": "CN=Internal CA",
    "expiration": "2027-12-31T23:59:59Z",
    "san_entries": [
      { "san_type": "dns", "san_value": "api.example.com" },
      { "san_type": "dns", "san_value": "*.example.com" }
    ]
  }'
```

Response (201 Created):
```json
{ "certificate_id": "550e8400-e29b-41d4-a716-446655440000" }
```

### GET /certificates/:id

```bash
curl http://localhost:8080/certificates/550e8400-e29b-41d4-a716-446655440000
```

Response (200 OK):
```json
{
  "certificate_id": "550e8400-e29b-41d4-a716-446655440000",
  "subject": "CN=api.example.com",
  "issuer": "CN=Internal CA",
  "expiration": "2027-12-31T23:59:59Z",
  "raw_pem": null,
  "created_at": "2026-03-09T12:00:00Z",
  "san_entries": [
    { "san_type": "dns", "san_value": "api.example.com" },
    { "san_type": "dns", "san_value": "*.example.com" }
  ]
}
```

### GET /certificates

```bash
# Basic listing
curl "http://localhost:8080/certificates?page=1&per_page=20"

# Filter by expiring within 30 days
curl "http://localhost:8080/certificates?expiring_within_days=30"
```

Response:
```json
{
  "data": [...],
  "total": 42,
  "page": 1,
  "per_page": 20
}
```

## Database Schema

### certificates
| Column | Type | Description |
|--------|------|-------------|
| certificate_id | UUID (PK) | Auto-generated |
| subject | TEXT | Certificate subject (CN) |
| issuer | TEXT | Certificate issuer |
| expiration | TIMESTAMPTZ | Expiry date |
| raw_pem | TEXT (nullable) | Original PEM data |
| created_at | TIMESTAMPTZ | Record creation time |

### san_entries
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL (PK) | Auto-increment |
| certificate_id | UUID (FK) | References certificates |
| san_type | TEXT | Type: dns, ip, email, uri |
| san_value | TEXT | The SAN value |

## Running Locally

### Option A: With Docker Compose (recommended)

```bash
docker compose up
# API available at http://localhost:8080
```

### Option B: Without Docker

```bash
# 1. Start PostgreSQL
docker run -d --name cert-pg \
  -e POSTGRES_DB=certs \
  -e POSTGRES_USER=app \
  -e POSTGRES_PASSWORD=secret \
  -p 5432:5432 \
  postgres:16-alpine

# 2. Set up environment
cp .env.example .env

# 3. Run the API
cargo run
# API available at http://localhost:8080
```

## Running Tests

```bash
# Start PostgreSQL and the API first, then:
DATABASE_URL=postgres://app:secret@localhost:5432/certs cargo test
```

## Container Security

- **Multi-stage build:** Build image (~2GB) is separate from runtime (~80MB)
- **Non-root user:** Application runs as `appuser`, not root
- **Slim base image:** `debian:bookworm-slim` for minimal attack surface
- **No build tools in runtime:** Only the compiled binary and CA certs
