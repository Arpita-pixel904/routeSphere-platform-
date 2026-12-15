import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { aiQuerySchema } from "../validators/schemas.js";
import { generateLogisticsInsight } from "../services/llmOrchestrator.js";
import { inspectPromptSecurity } from "../security/promptGuard.js";

const router = Router();

router.post("/copilot", (req, res) => {
  const parsed = aiQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  // 1. Prompt-Injection & Data Exfiltration Guardrail
  const guard = inspectPromptSecurity(parsed.data.prompt);
  if (!guard.safe) {
    return res.status(400).json({
      error: "SecurityPolicyViolation",
      message: guard.reason,
      blocked: true,
    });
  }

  // 2. Role-scoped data view so CUSTOMER AI queries cannot leak other tenants' shipments
  const scopedStore =
    req.user?.role === "CUSTOMER"
      ? {
          ...store,
          shipments: store.shipments.filter((s) => s.customerName === req.user.customerOrg),
          drivers: [],
          vehicles: [],
        }
      : store;

  const result = generateLogisticsInsight({
    prompt: guard.sanitizedPrompt,
    shipmentId: parsed.data.shipmentId,
    store: scopedStore,
  });

  return res.json({ data: result });
});

export default router;