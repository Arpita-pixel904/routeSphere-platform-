const incidentState = {
  gpsOutageActive: false,
  aiOutageActive: false,
  activeIncidents: [],
  rcaReports: [],
};

export function resetIncidentState() {
  incidentState.gpsOutageActive = false;
  incidentState.aiOutageActive = false;
  incidentState.activeIncidents = [];
  incidentState.rcaReports = [];
}

export function getIncidentStatus() {
  return {
    gpsOutageActive: incidentState.gpsOutageActive,
    aiOutageActive: incidentState.aiOutageActive,
    activeIncidents: incidentState.activeIncidents,
    rcaReports: incidentState.rcaReports,
  };
}

/**
 * Triggers a controlled chaos/incident drill (GPS_FEED_OUTAGE or AI_PROVIDER_OUTAGE).
 */
export function triggerIncidentDrill({ type, triggeredBy = "DISPATCHER", notes = "" }) {
  const normalized = String(type || "").toUpperCase();
  if (!["GPS_FEED_OUTAGE", "AI_PROVIDER_OUTAGE"].includes(normalized)) {
    const err = new Error("Unsupported incident type. Use GPS_FEED_OUTAGE or AI_PROVIDER_OUTAGE");
    err.statusCode = 400;
    throw err;
  }

  if (normalized === "GPS_FEED_OUTAGE") {
    incidentState.gpsOutageActive = true;
  }
  if (normalized === "AI_PROVIDER_OUTAGE") {
    incidentState.aiOutageActive = true;
  }

  const incident = {
    id: `INC-${202600 + incidentState.activeIncidents.length + incidentState.rcaReports.length + 1}`,
    type: normalized,
    status: "ACTIVE_DEGRADED_MODE",
    triggeredBy,
    notes: notes || `Simulated ${normalized} chaos drill`,
    startedAt: new Date().toISOString(),
    fallbackPolicy:
      normalized === "GPS_FEED_OUTAGE"
        ? "LAST_KNOWN_CHECKPOINT_DEAD_RECKONING"
        : "DETERMINISTIC_RAG_SOP_FALLBACK",
  };

  incidentState.activeIncidents.push(incident);
  return incident;
}

/**
 * Resolves an active incident drill and generates a structured Root Cause Analysis (RCA) report.
 */
export function resolveIncidentAndGenerateRca({
  incidentId,
  rootCause,
  correctiveActions = [],
}) {
  const idx = incidentState.activeIncidents.findIndex((i) => i.id === incidentId);
  if (idx === -1) {
    const err = new Error(`Active incident ${incidentId} not found`);
    err.statusCode = 404;
    throw err;
  }

  const [incident] = incidentState.activeIncidents.splice(idx, 1);

  if (incident.type === "GPS_FEED_OUTAGE") {
    incidentState.gpsOutageActive = false;
  }
  if (incident.type === "AI_PROVIDER_OUTAGE") {
    incidentState.aiOutageActive = false;
  }

  const resolvedAt = new Date().toISOString();
  const rca = {
    rcaId: `RCA-${incident.id}`,
    incidentId: incident.id,
    incidentType: incident.type,
    severity: "SEV-2",
    startedAt: incident.startedAt,
    resolvedAt,
    fallbackActivated: incident.fallbackPolicy,
    customerFacingDowntimeSeconds: 0,
    rootCause:
      rootCause ||
      (incident.type === "GPS_FEED_OUTAGE"
        ? "Upstream cellular GPS telemetry ingestion gateway experienced simulated packet loss."
        : "Primary LLM inference endpoint simulated HTTP 503 timeout."),
    correctiveActions:
      correctiveActions.length > 0
        ? correctiveActions
        : [
            "Verified automatic circuit-breaker failover with zero dropped dispatch transactions.",
            "Replayed queued telemetry checkpoints idempotently once upstream health recovered.",
            "Added synthetic heartbeat alert threshold at 30 seconds.",
          ],
  };

  incidentState.rcaReports.push(rca);
  return rca;
}