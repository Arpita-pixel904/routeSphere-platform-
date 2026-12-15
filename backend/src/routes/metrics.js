import { Router } from "express";
import { getObservabilitySnapshot } from "../observability/metricsMiddleware.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ data: getObservabilitySnapshot() });
});

export default router;