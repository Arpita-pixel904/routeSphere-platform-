import dotenv from "dotenv";
import { runDelayMitigationWorkflow } from "./workflows/dispatchAgentWorkflow.js";

dotenv.config();

const SWEEP_INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS || 60000);

async function executeWorkerCycle() {
  try {
    const run = await runDelayMitigationWorkflow({
      slaThresholdMinutes: 90,
      autoReroute: false,
    });
    console.log(
      `[RouteSphere-Worker] Sweep ${run.runId} completed | Mitigated: ${run.mitigations.length}`
    );
  } catch (err) {
    console.error("[RouteSphere-Worker] Sweep failed:", err.message);
  }
}

console.log(
  `[RouteSphere-Worker] Started background SLA & telemetry worker (interval: ${SWEEP_INTERVAL_MS}ms)`
);
executeWorkerCycle();
setInterval(executeWorkerCycle, SWEEP_INTERVAL_MS);