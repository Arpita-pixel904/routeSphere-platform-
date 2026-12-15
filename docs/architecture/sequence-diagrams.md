# RouteSphere System Sequence Diagrams

## 1. Atomic Dispatch Assignment Flow
```mermaid
sequenceDiagram
    actor Dispatcher
    participant API as Express Backend (/api/assignments)
    participant Lock as Concurrency Lock & Repo
    participant DB as PostgreSQL (Transaction)

    Dispatcher->>API: POST /api/assignments (Bearer JWT)
    API->>API: Verify RBAC Role (DISPATCHER/ADMIN)
    API->>Lock: Acquire locks (SHP, VEH, DRV)
    Lock->>DB: BEGIN TRANSACTION (SELECT ... FOR UPDATE)
    DB-->>Lock: Shipment weight <= Vehicle capacity & AVAILABLE
    Lock->>DB: UPDATE shipments, drivers, vehicles + INSERT assignment
    DB-->>Lock: COMMIT
    Lock-->>API: Release locks & return Assignment
    API-->>Dispatcher: 201 Created

sequenceDiagram
    actor DriverApp
    participant FastAPI as Tracking Service (:8000)
    participant Worker as Dispatch Agent Workflow
    participant RAG as SOP Vector Retriever
    participant Notify as Bounded Notification Gateway

    DriverApp->>FastAPI: POST /api/v1/telemetry/ingest
    FastAPI->>FastAPI: Check event_id idempotency & speed <= 250 km/h
    FastAPI-->>DriverApp: 201 Ingested (Latest Position Updated)
    Worker->>RAG: Retrieve Cold Chain / Corridor SOP
    RAG-->>Worker: SOP-COLD-01
    Worker->>Notify: Send bounded delay alert (non-blocking)
    Notify-->>Worker: SENT / QUEUED_FOR_RETRY