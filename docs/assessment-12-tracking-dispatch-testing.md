# Assessment 12 — Tracking & Dispatch Edge-Case & AI Regression Testing (RouteSphere)

## Overview
Hardened both the Node.js dispatch engine and Python FastAPI telemetry service against real-world operational anomalies, concurrency race conditions, and AI prompt-injection regressions.

## Edge Cases Covered
1. **Duplicate GPS Pings**: Idempotent `eventId` / `event_id` deduplication across both Express and FastAPI ingestion endpoints.
2. **Out-of-Order Telemetry Packets**: Late-arriving GPS packets are appended to historical event logs without regressing the `latest_position` projection.
3. **Impossible Coordinates & GPS Teleportation**: Rejects out-of-range coordinates (`|lat| > 90`, `|lng| > 180`) and physically impossible coordinate jumps (`> 250 km/h` implied speed) with HTTP `422`.
4. **Concurrent Dispatch Race Conditions**: Resource lock keys (`SHP:`, `VEH:`, `DRV:`) ensure concurrent dispatch requests cannot double-assign the same vehicle or shipment (`201` + `409 Conflict`).
5. **AI Regression Suite**: Verifies multi-vector prompt-injection blocking (`XSS`, `SQL/table dumps`, `RBAC bypass`, `system prompt leak`) while preserving grounded citations.

## Verification
```bash
cd backend && npm test
cd ../tracking-service && pytest -v