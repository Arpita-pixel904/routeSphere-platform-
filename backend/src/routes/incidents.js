import { Router } from "express";
import {
  getIncidentStatus,
  triggerIncidentDrill,
  resolveIncidentAndGenerateRca,
} from "../incidents/incidentSimulator.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ data: getIncidentStatus() });
});

router.post("/simulate", authorizeRoles("ADMIN", "DISPATCHER"), (req, res) => {
  const { type, notes } = req.body || {};
  try {
    const incident = triggerIncidentDrill({
      type,
      triggeredBy: req.user?.role || "DISPATCHER",
      notes,
    });
    return res.status(201).json({
      message: `Incident drill '${incident.type}' activated with fallback '${incident.fallbackPolicy}'`,
      data: incident,
    });
  } catch (err) {
    return res.status(err.statusCode || 400).json({ error: err.message });
  }
});

router.post("/recover", authorizeRoles("ADMIN", "DISPATCHER"), (req, res) => {
  const { incidentId, rootCause, correctiveActions } = req.body || {};
  if (!incidentId) {
    return res.status(400).json({ error: "incidentId is required" });
  }
  try {
    const rca = resolveIncidentAndGenerateRca({
      incidentId,
      rootCause,
      correctiveActions,
    });
    return res.json({
      message: "Incident resolved and RCA report generated",
      data: rca,
    });
  } catch (err) {
    return res.status(err.statusCode || 400).json({ error: err.message });
  }
});

export default router;