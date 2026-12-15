import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { aiQuerySchema } from "../validators/schemas.js";
import { generateLogisticsInsight } from "../services/llmOrchestrator.js";

const router = Router();

router.post("/copilot", (req, res) => {
  const parsed = aiQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const result = generateLogisticsInsight({
    prompt: parsed.data.prompt,
    shipmentId: parsed.data.shipmentId,
    store,
  });

  return res.json({ data: result });
});

export default router;