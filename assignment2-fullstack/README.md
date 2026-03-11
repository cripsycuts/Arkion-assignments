# Assignment 2 - Full-Stack Integration (Next.js + Rust Backend + TLS)

A Next.js frontend that integrates with the Rust Certificate API from Assignment 1, featuring server-side rendering, a dashboard, and TLS support.

## Tech Stack

- **Frontend:** Next.js (App Router) + TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Data Fetching:** React Query (@tanstack/react-query)
- **Backend:** Rust API (Assignment 1) + PostgreSQL
- **TLS:** Self-signed certificate for local development

## Architecture

```
Browser <--HTTPS--> Next.js (SSR) <--HTTP--> Rust API <--> PostgreSQL
```

- The Next.js app uses **Server Components** for the inventory page (SSR) and detail page
- Client-side pagination is handled via **React Query** with a Next.js API route proxy
- The API proxy (`/api/certificates`) forwards requests to the Rust backend, avoiding CORS issues

## Getting Started

### 1. Start the Backend

```bash
# Option A: Docker Compose (starts both Postgres + Rust API)
docker compose up -d

# Option B: Manual (if Assignment 1 is already running)
# See assignment1-rust-api/README.md
```

### 2. Set Up Environment

```bash
cp .env.local.example .env.local
# Edit RUST_API_URL if the API is not on localhost:8080
```

### 3. Start the Frontend

```bash
npm install
npm run dev
# Open http://localhost:3000
```

### 4. Add Some Test Data

```bash
# Create a certificate via the Rust API
curl -X POST http://localhost:8080/certificates \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "CN=api.example.com",
    "issuer": "CN=Internal CA",
    "expiration": "2026-04-01T00:00:00Z",
    "san_entries": [
      { "san_type": "dns", "san_value": "api.example.com" },
      { "san_type": "dns", "san_value": "*.example.com" }
    ]
  }'
```

## TLS Setup

### Generating Self-Signed Certificates

```bash
cd certs
bash generate-certs.sh
```

This generates `server.key` and `server.crt` for localhost.

### How TLS Works in This Setup

For **local development**, TLS can be configured in two ways:

1. **Reverse Proxy (recommended for production):** Place Caddy or nginx in front of Next.js to handle TLS termination. The docker-compose file can be extended to include Caddy.

2. **Custom HTTPS Server:** Create a `server.ts` that wraps Next.js with Node's `https.createServer`:
   ```typescript
   import https from 'https';
   import fs from 'fs';
   import next from 'next';

   const app = next({ dev: true });
   const handle = app.getRequestHandler();

   app.prepare().then(() => {
     https.createServer({
       key: fs.readFileSync('./certs/server.key'),
       cert: fs.readFileSync('./certs/server.crt'),
     }, (req, res) => handle(req, res))
     .listen(3000, () => console.log('HTTPS on https://localhost:3000'));
   });
   ```

### mTLS (Mutual TLS)

For mTLS, both client and server verify each other's certificates:
1. Generate a CA certificate
2. Generate server cert signed by CA
3. Generate client cert signed by CA
4. Configure the Rust API to require client certificates
5. Configure Next.js to present the client cert when making API calls

This is documented but not implemented in this demo. In production, mTLS would be handled by a service mesh (Istio, Linkerd) or API gateway.

## Features

- **Dashboard:** Shows total certificates and count expiring within 30 days
- **Inventory Page (`/inventory`):** SSR-rendered certificate list with pagination
- **Detail Page (`/inventory/[id]`):** SSR-rendered certificate detail with SAN entries
- **API Proxy:** Next.js API route proxies to Rust backend
- **React Query:** Client-side fetching with caching and stale-while-revalidate
- **TypeScript:** Strict mode with full type safety

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout with QueryProvider
│   ├── page.tsx                      # Redirect to /inventory
│   ├── api/certificates/route.ts     # Proxy to Rust API
│   └── inventory/
│       ├── page.tsx                  # SSR: dashboard + certificate list
│       └── [id]/page.tsx             # SSR: certificate detail
├── components/
│   ├── ui/ (Card, Badge, Pagination, Skeleton)
│   ├── Dashboard.tsx                 # Stats cards
│   ├── CertificateTable.tsx          # Paginated table with React Query
│   ├── CertificateDetail.tsx         # Detail view
│   └── Providers.tsx                 # React Query provider
├── hooks/
│   └── useCertificates.ts            # React Query hook
└── lib/
    ├── api.ts                        # Server-side fetch helpers
    └── types.ts                      # TypeScript interfaces
```
