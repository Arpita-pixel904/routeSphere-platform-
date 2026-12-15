# Assessment 06 — FastAPI Tracking & Telemetry Microservice (RouteSphere)

## Overview
Implemented the dedicated Python FastAPI telemetry service (`tracking-service/`) for real-time GPS event ingestion, out-of-order and duplicate event handling, latest shipment position projection, dynamic ETA calculation, and AI telemetry retrieval.

## Key Endpoints
- `GET /health` — Service health & tracked shipment count
- `POST /api/v1/telemetry/ingest` — Validates coordinates/speed via Pydantic, enforces `event_id` idempotency, and updates latest position projection only if `recorded_at` is newer
- `GET /api/v1/telemetry/shipments/{shipment_id}/latest` — Projected current GPS position and checkpoint count
- `GET /api/v1/telemetry/shipments/{shipment_id}/eta` — Dynamic remaining road distance, effective speed, ETA minutes, and SLA delay risk flag
- `POST /api/v1/ai/retrieve-telemetry` — Grounded live telemetry context retriever for AI Copilot queries

## Verification
```bash
cd tracking-service
pip install -r requirements.txt
pytest -v