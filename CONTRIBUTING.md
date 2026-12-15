# Contributing to RouteSphere

## Branching Strategy
- `main`: Protected production-ready branch; requires passing automated tests and PR review.
- `feat/<scope>-<description>`: New features or assessment modules (e.g., `feat/ai-prompt-v1.1`).
- `fix/<scope>-<description>`: Bug fixes and incident patches.
- `chore/<scope>-<description>`: CI/CD, dependency, or documentation updates.

## Commit Message Convention (Conventional Commits)
Format: `<type>(<scope>): <subject>`
- `feat(assessment-10): add versioned AI prompt registry and PR workflow`
- `fix(tracking): guard against out-of-order GPS telemetry timestamps`
- `test(security): verify customer shipment isolation under RBAC`

## Release Tagging
Semantic Versioning (`vMAJOR.MINOR.PATCH`) is used for tagged releases (e.g., `git tag -a v1.0.0 -m "RouteSphere Release v1.0.0"`).