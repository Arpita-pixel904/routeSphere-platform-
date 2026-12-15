# Assessment 03 — Logistics Database & Grounded RAG Retrieval (RouteSphere)

## Overview
Implemented the PostgreSQL relational data model, migration/seed runner, atomic dispatch transaction repository, and cosine-similarity RAG retrieval engine.

## Deliverables
1. **PostgreSQL Schema (`backend/db/migrations/001_init_logistics_schema.sql`)**:
   - Tables: `vehicles`, `drivers`, `routes`, `shipments`, `dispatch_assignments`, `tracking_events`, `maintenance_logs`, and `logistics_knowledge_docs`.
   - Indexed queries for shipment status and time-ordered telemetry lookups.
2. **Seed Data (`backend/db/seeds/001_seed_logistics_data.sql`)**:
   - Pre-populated fleet units, drivers, highway corridors, and initial shipments.
3. **Transactional Repository (`backend/src/db/logisticsRepository.js`)**:
   - Uses `BEGIN` / `COMMIT` / `ROLLBACK` with row-level `FOR UPDATE` locking in PostgreSQL (and atomic snapshot rollback in test mode) to prevent double-assignments or capacity violations.
4. **Grounded RAG Knowledge Retrieval (`backend/src/rag/vectorRetriever.js` & `POST /api/rag/retrieve`)**:
   - Embeds Logistics SOPs and combines cosine similarity ranking with live shipment state lookup to ground AI Copilot responses.

## Verification
```bash
cd backend
npm install
npm test