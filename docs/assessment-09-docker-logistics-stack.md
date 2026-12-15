# Assessment 09 — Docker Logistics Stack (RouteSphere)

## Overview
Containerized the entire RouteSphere multi-service architecture with production `Dockerfile`s, `.dockerignore` policies, a background SLA sweep worker (`backend/src/worker.js`), and a multi-container `docker-compose.yml` stack.

## Services in `docker-compose.yml`
1. **`postgres` (`5432`)**: PostgreSQL 16 with automatic schema & seed initialization scripts and `pg_isready` health check.
2. **`redis` (`6379`)**: Redis 7 cache/queue broker with `redis-cli ping` health check.
3. **`backend` (`4000`)**: Express REST API & AI/Workflow engine (`depends_on` healthy `postgres` and `redis`).
4. **`tracking-service` (`8000`)**: Python FastAPI GPS ingestion & ETA service.
5. **`dispatch-worker`**: Background worker executing periodic SLA delay sweeps.
6. **`frontend` (`3000`)**: Next.js Control Center UI.

## Usage
```bash
docker compose up --build -d
docker compose ps