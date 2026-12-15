## Summary
<!-- Describe the logistics feature, bug fix, or AI prompt version change in this PR -->

## Assessment / Module Scope
- [ ] Frontend (`frontend/`)
- [ ] Backend API & Workflows (`backend/`)
- [ ] Python Optimizer / FastAPI Tracking (`optimizer/`, `tracking-service/`)
- [ ] AI Prompt Registry / Evaluation Dataset (`backend/src/ai/`)
- [ ] Infrastructure / Docker / CI (`docker-compose.yml`, `.github/`)

## Verification Checklist
- [ ] Unit and integration tests pass (`npm test` / `pytest` / `unittest`)
- [ ] No secrets or `.env` files committed
- [ ] Grounded AI evaluation score remains `>= 0.85` with zero safety regressions
- [ ] Documentation and root `README.md` updated