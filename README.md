# RouteSphere — Fleet, Shipment, Dispatch & Real-Time Delivery Tracking Platform

**Repository:** `https://github.com/Arpita-pixel904/routeSphere-platform-`

RouteSphere is a full-stack, AI-enabled logistics and fleet telemetry platform engineered across **15 progressive production assessments**—covering dispatcher operations, live GPS tracking, route optimization, RBAC security, event-driven dispatch workflows, Docker orchestration, CI/CD, cloud deployment blueprints, and incident chaos resilience.

---

## Completed Assessments (15 / 15)

| # | Assessment | Status | Key Deliverables |
| :--- | :--- | :--- | :--- |
| **01** | **Logistics Frontend** | Completed | Next.js App Router + Tailwind UI (`Dispatcher`, `Driver`, `Warehouse`, `Customer Tracking`), AI Dispatch Copilot Drawer & Jest tests |
| **02** | **Logistics Backend APIs** | Completed | Node.js + Express (ES Modules) REST APIs (Shipments, Fleet, Drivers, Assignments, Routes, Tracking, POD, Maintenance), Zod validation, AI Copilot endpoint & Supertest suite |
| **03** | **Logistics Database & RAG** | Completed | PostgreSQL schema migrations, seed data, atomic `BEGIN/COMMIT/ROLLBACK` dispatch transactions & vector-grounded RAG SOP retriever (`POST /api/rag/retrieve`) |
| **04** | **Location & Role Security** | Completed | JWT authentication (`POST /api/auth/login`), 5-role RBAC middleware, customer shipment isolation, GPS coordinate privacy & AI prompt-injection guardrails |
| **05** | **Python Route Optimization** | Completed | Python geospatial ETA calculator, capacity & delivery-window route optimizer, telemetry data cleaning/congestion pipeline & unit tests |
| **06** | **FastAPI Tracking Service** | Completed | FastAPI GPS ingestion with idempotency & out-of-order protection, latest position projection, live ETA endpoint & AI telemetry retrieval service |
| **07** | **Dispatch & Event Engine** | Completed | Shipment state machine, idempotent event bus with retries & DLQ, and stateful agentic delay-mitigation workflow (`POST /api/workflows/delay-sweep`) |
| **08** | **Logistics Integrations** | Completed | Geocoding sandbox with bounded fallback, SHA-256 shipping label API, non-blocking notification gateway & MCP tool registry (`POST /api/integrations/tools/execute`) |
| **09** | **Docker Logistics Stack** | Completed | Production Dockerfiles + `docker-compose.yml` orchestrating Frontend, Backend, FastAPI Tracking, PostgreSQL, Redis & Background Worker with health checks |
| **10** | **Git Collaboration & AI Eval** | Completed | PR template, `CODEOWNERS`, `CONTRIBUTING.md`, `CHANGELOG.md`, versioned AI prompt registry (`v1.1.0` SHA-256) & golden evaluation benchmark (`POST /api/ai/evaluate`) |
| **11** | **Logistics CI/CD** | Completed | GitHub Actions CI/CD workflow (`routesphere-ci.yml`) running UI/API/Python tests, `npm audit`, AI quality gate (`npm run ai:gate`) & Docker builds |
| **12** | **Edge-Case & AI Testing** | Completed | Duplicate/out-of-order GPS tests, impossible teleportation guard (`>250 km/h`), concurrent dispatch race-condition locks & AI safety regression suite |
| **13** | **API Docs & Model Card** | Completed | OpenAPI 3.0 spec, Postman collection, webhook contracts, Mermaid sequence diagrams, AI Model Card & live `/api/docs/*` endpoints |
| **14** | **Logistics Deployment** | Completed | Cloud blueprints (`render.yaml`, `frontend/vercel.json`), DB backup script (`scripts/backup_db.sh`), security headers & latency/token observability (`GET /api/metrics`) |
| **15** | **Incident Simulation & RCA** | Completed | Simulated GPS telemetry outage & AI provider failover drills (`POST /api/incidents/simulate`), deterministic fallback modes & automated RCA generator (`POST /api/incidents/recover`) |

---

## Quick Start

### Full-Stack Docker Orchestration
```bash
docker compose up --build -d