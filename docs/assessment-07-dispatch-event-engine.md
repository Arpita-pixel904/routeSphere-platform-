# Assessment 07 — Dispatch & Event Engine + Stateful Agentic Workflow (RouteSphere)

## Overview
Implemented the deterministic shipment state machine, idempotent retryable event bus with Dead-Letter Queue (DLQ), and multi-step stateful agentic delay-recovery workflow.

## Key Capabilities
1. **Shipment State Machine (`backend/src/events/stateMachine.js`)**:
   - Enforces valid lifecycle transitions (`CREATED -> ASSIGNED -> IN_TRANSIT -> DELAYED -> DELIVERED / CANCELLED`) and rejects illegal state jumps with HTTP `409 Conflict`.
2. **Idempotent Event Bus & Retry/DLQ (`backend/src/events/eventBus.js`)**:
   - Deduplicates requests via `x-idempotency-key`, retries transient handler failures up to `maxRetries`, and isolates exhausted events in `deadLetterQueue`.
3. **Stateful Agentic Delay Recovery (`backend/src/workflows/dispatchAgentWorkflow.js` & `POST /api/workflows/delay-sweep`)**:
   - Executes a 4-stage pipeline (`DETECT_DELAYED_SHIPMENTS` -> `RAG_SOP_LOOKUP` -> `STANDBY_FLEET_ALLOCATION` -> `IDEMPOTENT_EVENT_PUBLISH`) with auditable run history (`GET /api/workflows/runs`).

## Verification
```bash
cd backend
npm test