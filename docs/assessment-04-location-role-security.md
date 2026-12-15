# Assessment 04 — Location & Role Security + AI Guardrails (RouteSphere)

## Overview
Implemented JWT authentication, Role-Based Access Control (RBAC), tenant/customer shipment visibility scoping, coarse-grained customer GPS privacy, and prompt-injection guardrails for the AI Copilot.

## Security Controls Implemented
1. **JWT Authentication (`POST /api/auth/login` & `authMiddleware.js`)**:
   - Supports 5 operational roles: `ADMIN`, `DISPATCHER`, `DRIVER`, `WAREHOUSE`, and `CUSTOMER`.
2. **Role-Based Access Control (`authorizeRoles`)**:
   - Restricts dispatch creation to `ADMIN` and `DISPATCHER`, fleet endpoints to operational staff, and POD submission to `DRIVER` / `DISPATCHER`.
3. **Customer Visibility & GPS Location Privacy**:
   - `CUSTOMER` tokens only return shipments matching their `customerOrg`, block cross-tenant access (`403 Forbidden`), redact internal `driverId` fields, and coarsen GPS latitude/longitude precision to 2 decimal places.
4. **AI Prompt-Injection Guardrails (`backend/src/security/promptGuard.js`)**:
   - Inspects user prompts before LLM/RAG execution to block instruction overrides, SQL/table dumps, secret extraction, and cross-tenant data leakage.

## Verification
```bash
cd backend
npm install
npm test