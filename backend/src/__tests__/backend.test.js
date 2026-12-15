import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/memoryStore.js";

describe("RouteSphere Logistics Backend APIs (Assessment 02)", () => {
  beforeEach(() => {
    resetStore();
  });

  test("GET /health returns service status OK", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("OK");
  });

  test("POST /api/shipments creates a new shipment and validates payload", async () => {
    const invalidRes = await request(app).post("/api/shipments").send({ customerName: "" });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(app).post("/api/shipments").send({
      customerName: "Tata AutoComp",
      origin: "Pune Pimpri",
      destination: "Chennai Sriperumbudur",
      priority: "HIGH",
      weightKg: 1200,
      etaMinutes: 940,
    });
    expect(validRes.status).toBe(201);
    expect(validRes.body.data.id).toBe("SHP-1004");
    expect(validRes.body.data.status).toBe("CREATED");
  });

  test("POST /api/assignments assigns driver & vehicle with capacity validation", async () => {
    const res = await request(app).post("/api/assignments").send({
      shipmentId: "SHP-1003",
      driverId: "DRV-03",
      vehicleId: "VEH-108",
      routeId: "RTE-01",
    });

    expect(res.status).toBe(201);
    expect(res.body.data.shipmentId).toBe("SHP-1003");

    const shpRes = await request(app).get("/api/shipments/SHP-1003");
    expect(shpRes.body.data.status).toBe("ASSIGNED");
    expect(shpRes.body.data.driverId).toBe("DRV-03");
  });

  test("POST /api/tracking & POST /api/shipments/:id/pod complete full delivery lifecycle", async () => {
    const trackRes = await request(app).post("/api/tracking").send({
      shipmentId: "SHP-1001",
      lat: 18.9512,
      lng: 72.9481,
      speedKmph: 55,
      locationNote: "Uran JNPT Approach",
    });
    expect(trackRes.status).toBe(201);

    const podRes = await request(app).post("/api/shipments/SHP-1001/pod").send({
      recipientName: "Vikram Deshmukh",
      signatureHash: "SIG-99281-VERIFIED",
      notes: "Received in intact condition",
    });
    expect(podRes.status).toBe(201);
    expect(podRes.body.data.status).toBe("DELIVERED");
    expect(podRes.body.data.pod.recipientName).toBe("Vikram Deshmukh");
  });

  test("POST /api/ai/copilot returns grounded delay insights with citations", async () => {
    const res = await request(app).post("/api/ai/copilot").send({
      prompt: "Which shipments are currently delayed?",
    });

    expect(res.status).toBe(200);
    expect(res.body.data.grounded).toBe(true);
    expect(res.body.data.citations).toContain("SHP-1002");
  });
});