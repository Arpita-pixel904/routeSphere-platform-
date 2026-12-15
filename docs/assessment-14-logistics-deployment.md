# Assessment 14 — Logistics Cloud Deployment & Observability (RouteSphere)

## Overview
Configured production deployment blueprints for Render and Vercel, added HTTP security hardening headers, automated PostgreSQL backup tooling, and real-time latency & AI token observability.

## Deliverables
1. **Render Blueprint (`render.yaml`)**: Provisions `routesphere-backend` (Node.js), `routesphere-tracking-service` (Python FastAPI), and managed `routesphere-postgres` with health checks and generated `JWT_SECRET`.
2. **Vercel Frontend Config (`frontend/vercel.json`)**: Configures Next.js production builds with strict `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` headers.
3. **Database Backup Automation (`scripts/backup_db.sh`)**: Compressed `pg_dump` backup script with timestamped snapshots.
4. **Security & Observability Middleware (`GET /api/metrics`)**: Tracks request volume, error rates, average/p95 latency, blocked AI prompt injections, and estimated prompt/completion tokens.