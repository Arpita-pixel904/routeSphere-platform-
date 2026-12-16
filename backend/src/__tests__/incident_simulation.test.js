import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/memoryStore.js";
import { resetIncidentState } from "../incidents/incidentSimulator.js";

describe("RouteSphere Incident Simulation, AI Fallback & RCA (Assessment 15)", () => {
  beforeEach(() => {
    resetStore();
    resetIncidentState();
  });

  test("Simulates GPS telemetry outage with degraded checkpoint fallback and recovers with RCA", async () => {
    // 1. Trigger GPS outage drill
    const simRes = await request(app).post("/api/incidents/simulate").send({
      type: "GPS_FEED_OUTAGE",
      notes: "Simulated regional cellular tower outage on NH-60",
    });
    expect(simRes.status).toBe(201);
    const incidentId = simRes.body.data.id;

    // 2. Ingestion returns 503 with edge buffer guidance while GET serves degraded last checkpoint
    const ingestRes = await request(app).post("/api/tracking").send({
      shipmentId: "SHP-1001",
      lat: 19.01,
      lng: 73.02,
      speedKmph: 55,
      locationNote: "Panvel",
    });
    expect(ingestRes.status).toBe(503);
    expect(ingestRes.body.fallbackAction).toBe("QUEUED_ON_EDGE_DEVICE_FOR_REPLAY");

    const readRes = await request(app).get("/api/tracking/SHP-1001");
    expect(readRes.status).toBe(200);
    expect(readRes.body.degradedMode).toBe(true);
    expect(readRes.body.count).toBeGreaterThanOrEqual(1);

    // 3. Recover incident and generate RCA
    const recoverRes = await request(app).post("/api/incidents/recover").send({
      incidentId,
    });
    expect(recoverRes.status).toBe(200);
    expect(recoverRes.body.data.rcaId).toBe(`RCA-${incidentId}`);
    expect(recoverRes.body.data.customerFacingDowntimeSeconds).toBe(0);
  });

  test("Simulates AI LLM provider outage and fails over to deterministic RAG SOP fallback", async () => {
    const simRes = await request(app).post("/api/incidents/simulate").send({
      type: "AI_PROVIDER_OUTAGE",
    });
    expect(simRes.status).toBe(201);
    const incidentId = simRes.body.data.id;

    const aiRes = await request(app).post("/api/ai/copilot").send({
      prompt: "Which shipments are delayed?",
    });
    expect(aiRes.status).toBe(200);
    expect(aiRes.body.data.degradedFallback).toBe(true);
    expect(aiRes.body.data.provider).toBe("DETERMINISTIC_RAG_SOP_FALLBACK");
    expect(aiRes.body.data.answer).toContain("SHP-1002");

    const recoverRes = await request(app).post("/api/incidents/recover").send({
      incidentId,
    });
    expect(recoverRes.status).toBe(200);
    expect(recoverRes.body.data.incidentType).toBe("AI_PROVIDER_OUTAGE");
  });
});