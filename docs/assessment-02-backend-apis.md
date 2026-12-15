# Assessment 02 — Logistics Backend APIs (RouteSphere)

## Overview
Implemented the modular RESTful backend service (`backend/`) using Node.js, Express (ES Modules), and Zod schema validation.

## API Endpoints
- **Health**: `GET /health`
- **Shipments & POD**:
  - `GET /api/shipments` (supports `?status=` and `?trackingCode=`)
  - `GET /api/shipments/:id`
  - `POST /api/shipments`
  - `PATCH /api/shipments/:id/status`
  - `POST /api/shipments/:id/pod`
- **Fleet, Drivers, Routes & Maintenance**:
  - `GET / POST /api/fleet/vehicles`
  - `GET / POST /api/fleet/drivers`
  - `GET /api/fleet/routes`
  - `GET / POST /api/fleet/maintenance`
- **Dispatch Assignments**:
  - `GET / POST /api/assignments` (enforces vehicle availability and weight capacity checks)
- **Live Tracking**:
  - `GET /api/tracking/:shipmentId`
  - `POST /api/tracking`
- **AI Dispatch Copilot**:
  - `POST /api/ai/copilot` (grounded operational reasoning with shipment citations)

## Verification
```bash
cd backend
npm install
npm test