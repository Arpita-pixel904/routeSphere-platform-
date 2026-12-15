import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { transitionShipmentState } from "../events/stateMachine.js";
import { dispatchEventBus } from "../events/eventBus.js";
import {
  runDelayMitigationWorkflow,
  getWorkflowRuns,
} from "../workflows/dispatchAgentWorkflow.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/runs", (_req, res) => {
  res.json({
    workflowRuns: getWorkflowRuns(),
    eventCount: dispatchEventBus.eventLog.length,
    dlqCount: dispatchEventBus.deadLetterQueue.length,
  });
});

router.post(
  "/transition",
  authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE", "DRIVER"),
  async (req, res) => {
    const { shipmentId, nextState, delayReason, etaMinutes } = req.body || {};
    const idempotencyKey = req.headers["x-idempotency-key"] || req.body?.idempotencyKey;

    if (!shipmentId || !nextState) {
      return res.status(400).json({ error: "shipmentId and nextState are required" });
    }

    const shipment = store.shipments.find((s) => s.id === shipmentId);
    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }

    // Check idempotency first before mutating state
    if (idempotencyKey && dispatchEventBus.processedKeys.has(idempotencyKey)) {
      return res.status(200).json({
        message: "Duplicate transition request ignored idempotently",
        idempotentReplay: true,
        data: dispatchEventBus.processedKeys.get(idempotencyKey),
      });
    }

    try {
      const transitionResult = transitionShipmentState(
        shipment,
        String(nextState).toUpperCase(),
        { delayReason, etaMinutes }
      );

      const eventOutcome = await dispatchEventBus.publish({
        idempotencyKey,
        eventType: "SHIPMENT_STATE_TRANSITION",
        payload: { shipmentId, nextState },
        handler: () => transitionResult,
      });

      return res.json({
        message: "Shipment state transitioned",
        data: eventOutcome,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({ error: err.message });
    }
  }
);

router.post(
  "/delay-sweep",
  authorizeRoles("ADMIN", "DISPATCHER"),
  async (req, res) => {
    const { slaThresholdMinutes, autoReroute } = req.body || {};
    const run = await runDelayMitigationWorkflow({
      slaThresholdMinutes: slaThresholdMinutes ?? 90,
      autoReroute: Boolean(autoReroute),
    });
    return res.status(201).json({ data: run });
  }
);

export default router;