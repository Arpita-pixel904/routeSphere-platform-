# Assessment 05 — Python Route Optimization & Logistics Data Pipeline (RouteSphere)

## Overview
Built the Python logistics optimization and telemetry analytics engine (`optimizer/`) to compute road distances, optimize multi-stop vehicle dispatch under capacity and SLA constraints, and clean raw GPS telemetry streams.

## Core Modules
1. **Geospatial Distance & Road ETA (`optimizer/src/geo_distance.py`)**:
   - Computes Haversine great-circle distance and applies highway circuity (`1.22x`) and congestion multipliers to estimate realistic travel duration.
2. **Capacity & Window-Aware Route Optimizer (`optimizer/src/route_optimizer.py`)**:
   - Allocates cargo by priority (`CRITICAL` -> `LOW`) within vehicle `capacity_kg`, sequences stops via urgency-weighted nearest-neighbor, and flags SLA deadline breaches.
3. **Telemetry & Congestion Pipeline (`optimizer/src/telemetry_pipeline.py`)**:
   - Deduplicates event IDs, rejects out-of-bounds GPS coordinates or implausible speeds, and computes per-shipment congestion risk scores (`LOW`, `MEDIUM`, `HIGH`).

## Verification
```bash
cd optimizer
python -m unittest discover -s tests -v