# Changelog

All notable releases of **RouteSphere** follow Semantic Versioning (`vMAJOR.MINOR.PATCH`).

## [v1.0.0-rc1] - 2026-12-16
### Added
- Git collaboration workflow (`.github/pull_request_template.md`, `.github/CODEOWNERS`, `CONTRIBUTING.md`).
- Versioned AI Prompt Registry (`v1.0.0`, `v1.1.0`) with deterministic SHA-256 prompt hashing.
- Automated AI Golden Evaluation Dataset and quality benchmark endpoint (`POST /api/ai/evaluate`).

## [v0.9.0] - 2026-12-15
### Added
- Full 6-container Docker Compose logistics stack (`postgres`, `redis`, `backend`, `tracking-service`, `dispatch-worker`, `frontend`).
- Multi-service REST APIs, RBAC security, Python route optimization, and FastAPI real-time telemetry ingestion.