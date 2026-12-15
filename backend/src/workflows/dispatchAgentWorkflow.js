import { store } from "../store/memoryStore.js";
import { transitionShipmentState } from "../events/stateMachine.js";
import { dispatchEventBus } from "../events/eventBus.js";
import { retrieveGroundedContext } from "../rag/vectorRetriever.js";

const workflowRuns = [];

export function resetWorkflowRuns() {
  workflowRuns.length = 0;
}

export function getWorkflowRuns() {
  return workflowRuns;
}

/**
 * Stateful Agentic Delay Detection & Mitigation Workflow:
 * Step 1: Detect SLA-breaching or delayed shipments
 * Step 2: Retrieve grounded SOP policy via RAG
 * Step 3: Check standby vehicles & drivers
 * Step 4: Transition state & generate structured mitigation plan
 */
export async function runDelayMitigationWorkflow({ slaThresholdMinutes = 90, autoReroute = false } = {}) {
  const runId = `WF-${Date.now().toString().slice(-6)}`;
  const steps = [];

  // Step 1: Detect delayed shipments (either already DELAYED or ETA > threshold while IN_TRANSIT)
  const impacted = store.shipments.filter(
    (s) =>
      s.status === "DELAYED" ||
      (s.status === "IN_TRANSIT" && Number(s.etaMinutes) > Number(slaThresholdMinutes))
  );

  steps.push({
    step: "DETECT_DELAYED_SHIPMENTS",
    status: "COMPLETED",
    detectedCount: impacted.length,
    shipmentIds: impacted.map((s) => s.id),
  });

  const mitigations = [];

  for (const shipment of impacted) {
    if (shipment.status === "IN_TRANSIT") {
      transitionShipmentState(shipment, "DELAYED", {
        delayReason: `SLA threshold (${slaThresholdMinutes}m) exceeded; current ETA ${shipment.etaMinutes}m`,
      });
    }

    // Step 2: Grounded SOP lookup
    const rag = retrieveGroundedContext(`delay escalation ${shipment.customerName}`, store, 1);
    const appliedSop = rag.sopChunks[0]?.docId || "SOP-COLD-01";

    // Step 3: Check standby fleet
    const standbyVehicle = store.vehicles.find(
      (v) => v.status === "AVAILABLE" && v.capacityKg >= shipment.weightKg
    );
    const standbyDriver = store.drivers.find((d) => d.status === "AVAILABLE");

    let actionTaken = "ESCALATED_TO_DISPATCHER_QUEUE";
    if (autoReroute && standbyVehicle && standbyDriver) {
      shipment.vehicleId = standbyVehicle.id;
      shipment.driverId = standbyDriver.id;
      standbyVehicle.status = "ACTIVE";
      standbyDriver.status = "ON_ROUTE";
      transitionShipmentState(shipment, "IN_TRANSIT", {
        delayReason: null,
        etaMinutes: Math.max(30, Math.round(shipment.etaMinutes * 0.7)),
      });
      actionTaken = `REROUTED_TO_${standbyVehicle.id}_WITH_${standbyDriver.id}`;
    }

    // Step 4: Publish idempotent domain event
    const eventResult = await dispatchEventBus.publish({
      idempotencyKey: `delay-mitigation-${runId}-${shipment.id}`,
      eventType: "SHIPMENT_DELAY_MITIGATED",
      payload: { shipmentId: shipment.id, actionTaken, appliedSop },
    });

    mitigations.push({
      shipmentId: shipment.id,
      appliedSop,
      standbyAvailable: Boolean(standbyVehicle && standbyDriver),
      actionTaken,
      eventId: eventResult.id,
    });
  }

  steps.push({
    step: "EXECUTE_AGENT_MITIGATION",
    status: "COMPLETED",
    mitigatedCount: mitigations.length,
  });

  const runRecord = {
    runId,
    workflowType: "STATEFUL_DELAY_RECOVERY",
    state: "SUCCEEDED",
    steps,
    mitigations,
    completedAt: new Date().toISOString(),
  };

  workflowRuns.push(runRecord);
  return runRecord;
}