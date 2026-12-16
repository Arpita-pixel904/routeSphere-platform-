import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { aiQuerySchema } from "../validators/schemas.js";
import { generateLogisticsInsight } from "../services/llmOrchestrator.js";
import { inspectPromptSecurity } from "../security/promptGuard.js";
import { getPromptCatalog, getActivePrompt } from "../ai/promptRegistry.js";
import { runAiEvaluationSuite } from "../ai/promptEvaluator.js";
import { recordAiUsage } from "../observability/metricsMiddleware.js";
import { getIncidentStatus } from "../incidents/incidentSimulator.js";

const router = Router();

router.get("/prompts", (_req, res) => {
  res.json({
    activePrompt: getActivePrompt(),
    versions: getPromptCatalog(),
  });
});

router.post("/evaluate", (req, res) => {
  const { promptVersion } = req.body || {};
  const report = runAiEvaluationSuite(store, promptVersion || "v1.1.0");
  return res.json({ data: report });
});

router.post("/copilot", (req, res) => {
  const parsed = aiQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const guard = inspectPromptSecurity(parsed.data.prompt);
  if (!guard.safe) {
    recordAiUsage({ promptText: parsed.data.prompt, blocked: true });
    return res.status(400).json({
      error: "SecurityPolicyViolation",
      message: guard.reason,
      blocked: true,
    });
  }

  const incident = getIncidentStatus();
  if (incident.aiOutageActive) {
    const delayed = store.shipments.filter((s) => s.status === "DELAYED");
    const fallbackAnswer = `[DETERMINISTIC FALLBACK MODE] Primary LLM provider unavailable. Active delayed shipments: ${
      delayed.map((d) => `${d.id} (${d.delayReason || "SLA Alert"})`).join(", ") || "None"
    }. Follow SOP-COLD-01 for perishable delays.`;

    recordAiUsage({
      promptText: guard.sanitizedPrompt,
      answerText: fallbackAnswer,
      blocked: false,
    });

    return res.json({
      data: {
        answer: fallbackAnswer,
        grounded: true,
        degradedFallback: true,
        provider: "DETERMINISTIC_RAG_SOP_FALLBACK",
        citations: delayed.map((d) => d.id),
      },
    });
  }

  const scopedStore =
    req.user?.role === "CUSTOMER"
      ? {
          ...store,
          shipments: store.shipments.filter((s) => s.customerName === req.user.customerOrg),
          drivers: [],
          vehicles: [],
        }
      : store;

  const activePrompt = getActivePrompt();
  const result = generateLogisticsInsight({
    prompt: guard.sanitizedPrompt,
    shipmentId: parsed.data.shipmentId,
    store: scopedStore,
  });

  recordAiUsage({
    promptText: guard.sanitizedPrompt,
    answerText: result.answer,
    blocked: false,
  });

  return res.json({
    data: {
      ...result,
      promptVersion: activePrompt.version,
      promptChecksum: activePrompt.checksum,
    },
  });
});

export default router;