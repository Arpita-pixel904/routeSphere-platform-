# Assessment 01 — Logistics Frontend (RouteSphere)

## Overview
Built the responsive **RouteSphere Logistics Control Center** using Next.js (App Router), React, and Tailwind CSS.

## Key Modules Implemented
1. **Dispatcher Control View**: Live KPI metrics, corridor telemetry radar, status filtering (`ALL`, `IN_TRANSIT`, `DELAYED`, `ASSIGNED`, `DELIVERED`), and one-click route/driver reassignment.
2. **Driver Route & Delivery Console**: Active job queue, GPS ping simulation, and Proof of Delivery (POD) submission workflow.
3. **Warehouse Dock Operations**: Outbound/inbound loading bay verification and carrier release actions.
4. **Customer Shipment Tracking**: Real-time shipment lookup by tracking ID (`RS-88421-PNQ`) with progress bar and checkpoint timeline.
5. **RouteSphere AI Copilot Drawer**: Grounded operational assistant summarizing delay risks and fleet status.

## Verification
Run unit and UI interaction tests:
```bash
cd frontend
npm install
npm test