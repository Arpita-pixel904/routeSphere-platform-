import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/memoryStore.js";
import { dispatchEventBus } from "../events/eventBus.js";
import { resetWorkflowRuns } from "../workflows/dispatchAgentWorkflow.js";

describe("RouteSphere Dispatch State Machine, Retries & Agentic Workflow (Assessment 07)", () => {
  beforeEach(() => {
    resetStore();
    dispatchEventBus.reset();
    resetWorkflowRuns();
  });

  test("Enforces valid state machine transitions and rejects invalid jumps", async () => {
    // SHP-1003 is CREATED -> cannot jump directly to DELIVERED
    const invalidRes = await request(app).post("/api/workflows/transition").send({
      shipmentId: "SHP-1003",
      nextState: "DELIVERED",
    });
    expect(invalidRes.status).toBe(409);
    expect(invalidRes.body.error).toMatch(/Invalid state transition/i);

    // Valid transition: CREATED -> ASSIGNED
    const validRes = await request(app).post("/api/workflows/transition").send({
      shipmentId: "SHP-1003",
      nextState: "ASSIGNED",
    });
    expect(validRes.status).toBe(200);
    expect(validRes.body.data.result.currentState).toBe("ASSIGNED");
  });

  test("Deduplicates repeated state transition events via x-idempotency-key", async () => {
    const first = await request(app)
      .post("/api/workflows/transition")
      .set("x-idempotency-key", "idem-key-001")
      .send({ shipmentId: "SHP-1001", nextState: "DELAYED", delayReason: "Rain delay" });

    expect(first.status).toBe(200);
    expect(first.body.idempotentReplay).toBeUndefined();

    const replay = await request(app)
      .post("/api/workflows/transition")
      .set("x-idempotency-key", "idem-key-001")
      .send({ shipmentId: "SHP-1001", nextState: "DELAYED", delayReason: "Rain delay" });

    expect(replay.status).toBe(200);
    expect(replay.body.idempotentReplay).toBe(true);
  });

  test("Event bus retries transient failures and moves exhausted events to Dead Letter Queue", async () => {
    let calls = 0;
    const recovered = await dispatchEventBus.publish({
      idempotencyKey: "retry-success-1",
      eventType: "TELEMETRY_SYNC",
      payload: { shipmentId: "SHP-1001" },
      maxRetries: 3,
      handler: () => {
        calls += 1;
        if (calls < 2) throw new Error("Temporary network timeout");
        return { synced: true };
      },
    });
    expect(recovered.status).toBe("PROCESSED");
    expect(recovered.attempts).toBe(2);

    const failed = await dispatchEventBus.publish({
      idempotencyKey: "retry-fail-1",
      eventType: "BROKEN_WEBHOOK",
      payload: {},
      maxRetries: 2,
      handler: () => {
        throw new Error("Permanent downstream outage");
      },
    });
    expect(failed.status).toBe("DEAD_LETTERED");
    expect(dispatchEventBus.deadLetterQueue.length).toBe(1);
  });

  test("POST /api/workflows/delay-sweep executes multi-step stateful agent recovery", async () => {
    const res = await request(app).post("/api/workflows/delay-sweep").send({
      slaThresholdMinutes: 90,
      autoReroute: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.state).toBe("SUCCEEDED");
    expect(res.body.data.mitigations.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.mitigations[0].shipmentId).toBe("SHP-1002");
    expect(res.body.data.mitigations[0].actionTaken).toContain("REROUTED_TO_VEH-108");
    expect(store.shipments.find((s) => s.id === "SHP-1002").status).toBe("IN_TRANSIT");
  });
});