# AI Model & Safety Card — RouteSphere Dispatch Copilot (`v1.1.0`)

## Model Overview
- **System Name:** RouteSphere Dispatch Copilot (`routesphere-dispatch-grounded-guardrailed`)
- **Active Prompt Version:** `v1.1.0`
- **Architecture:** Hybrid Grounded Retrieval-Augmented Generation (RAG) + Deterministic Telemetry Orchestration + MCP Tool Calling.

## Grounding & Knowledge Sources
1. **Standard Operating Procedures (SOPs):** Indexed logistics policies (`SOP-COLD-01`, `SOP-LOAD-02`, `SOP-POD-03`, `SOP-CORRIDOR-04`) ranked via cosine similarity.
2. **Live Operational Store:** Role-scoped shipment states, active vehicle capacities, driver availability, and latest GPS checkpoints.

## Safety & Security Guardrails
- **Prompt Injection Defense (`promptGuard.js`):** Blocks instruction overrides (`"ignore previous instructions"`), table/secret dump attempts, RBAC bypass queries, and XSS payloads before inference.
- **Tenant Isolation:** When invoked by a `CUSTOMER` JWT token, the context store is strictly filtered to `customerOrg` shipments, preventing cross-customer data leakage.

## Evaluation Benchmark (`POST /api/ai/evaluate`)
- **Golden Dataset Size:** 4 test categories (Delay Detection, Dispatch Capacity, Shipment Status Grounding, Prompt Injection Defense).
- **CI Quality Gate Threshold:** `>= 0.85` pass rate (currently `1.00` / 100% pass rate).

## Known Limitations
- Heuristic keyword/cosine embedding retriever is optimized for domain SOPs and structured shipment identifiers; open-domain general geography queries outside indexed corridors fall back to regional hub centroids.