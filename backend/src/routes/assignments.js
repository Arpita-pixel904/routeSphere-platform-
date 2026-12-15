import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { createAssignmentSchema } from "../validators/schemas.js";
import { executeTransactionalDispatch } from "../db/logisticsRepository.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ count: store.assignments.length, data: store.assignments });
});

router.post("/", async (req, res) => {
  const parsed = createAssignmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  try {
    const assignment = await executeTransactionalDispatch(parsed.data);
    return res.status(201).json({ message: "Dispatch assignment created", data: assignment });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message });
  }
});

export default router;