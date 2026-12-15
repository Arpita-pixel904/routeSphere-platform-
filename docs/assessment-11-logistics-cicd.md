# Assessment 11 — Logistics CI/CD Pipeline (RouteSphere)

## Overview
Implemented an automated multi-job GitHub Actions CI/CD pipeline (`.github/workflows/routesphere-ci.yml`) with continuous testing, dependency vulnerability scanning, AI prompt quality gating, and Docker image build verification.

## Pipeline Stages
1. **`backend-and-ai-gate`**:
   - Runs `npm ci`, `npm audit --audit-level=high`, Jest/Supertest backend & RBAC tests, and `npm run ai:gate` (enforcing `>= 85%` accuracy and zero prompt-injection bypasses).
2. **`frontend-build-and-test`**:
   - Executes Jest component tests and validates `npm run build` for Next.js.
3. **`python-services-test`**:
   - Runs `unittest` for the Python route optimizer and `pytest` for the FastAPI GPS tracking service.
4. **`docker-compose-validation`**:
   - Runs only after all test and AI gates pass; validates `docker-compose.yml` and builds container images.

## Verification
```bash
cd backend
npm run ai:gate
npm test