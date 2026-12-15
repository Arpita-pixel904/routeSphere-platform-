# Assessment 10 — Git Collaboration & Versioned AI Prompts/Eval Datasets (RouteSphere)

## Overview
Established team Git collaboration standards alongside a versioned AI prompt registry and automated golden evaluation benchmark.

## Deliverables
1. **Git Governance & Release Standards**:
   - `.github/pull_request_template.md`: Enforces module scope tagging, automated test checks, secret hygiene, and AI quality gate sign-off.
   - `.github/CODEOWNERS`: Assigns ownership over security, database, AI prompt registry, and Docker stack configurations.
   - `CONTRIBUTING.md` & `CHANGELOG.md`: Defines `feat/`, `fix/`, `chore/` feature-branch conventions, Conventional Commits, and semantic release tags.
2. **Versioned AI Prompt Registry (`GET /api/ai/prompts`)**:
   - Tracks prompt versions (`v1.0.0`, `v1.1.0`) with deterministic SHA-256 checksums attached to every `/api/ai/copilot` response.
3. **Golden Evaluation Dataset & Quality Gate (`POST /api/ai/evaluate`)**:
   - Evaluates delay detection, dispatch capacity reasoning, shipment status grounding, and prompt-injection blocking against a `>= 0.85` pass-rate threshold.

## Verification
```bash
cd backend
npm test