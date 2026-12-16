# Root Cause Analysis (RCA-2026-001) — Simulated GPS Telemetry & AI Provider Failover Drill

- **Incident ID:** `INC-202601` / `INC-202602`
- **Severity:** `SEV-2` (Controlled Chaos Engineering GameDay)
- **Customer-Facing Downtime:** `0 seconds` (Graceful degraded fallback verified)

## Executive Summary
During Assessment 15 resilience testing, RouteSphere simulated both a regional GPS telemetry ingestion outage (`GPS_FEED_OUTAGE`) and an upstream AI LLM provider outage (`AI_PROVIDER_OUTAGE`). Both subsystems failed over automatically without dropping active dispatch operations or exposing raw errors to customers.

## Root Cause & Mitigation Flow
1. **GPS Telemetry Outage (`POST /api/incidents/simulate` -> `GPS_FEED_OUTAGE`)**:
   - **Behavior:** Live ingestion (`POST /api/tracking`) returned `503` with `QUEUED_ON_EDGE_DEVICE_FOR_REPLAY`, while tracking reads (`GET /api/tracking/:shipmentId`) continued serving the last verified checkpoint with `degradedMode: true`.
2. **AI Provider Outage (`POST /api/incidents/simulate` -> `AI_PROVIDER_OUTAGE`)**:
   - **Behavior:** `/api/ai/copilot` switched seamlessly to `DETERMINISTIC_RAG_SOP_FALLBACK`, grounding answers directly from delayed shipment state and `SOP-COLD-01`.

## Corrective & Preventive Actions
1. Maintain edge-device event buffering with idempotent `eventId` replay upon cellular recovery.
2. Keep deterministic RAG SOP fallback enabled on all production AI endpoints.
3. Monitor `GET /api/metrics` for HTTP error spikes and latency anomalies.