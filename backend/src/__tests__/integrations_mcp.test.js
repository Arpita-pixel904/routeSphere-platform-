import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/memoryStore.js";
import { resetNotifications } from "../integrations/notificationService.js";

describe("RouteSphere Logistics Integrations, Bounded Failures & MCP Tools (Assessment 08)", () => {
  beforeEach(() => {
    resetStore();
    resetNotifications();
  });

  test("POST /api/integrations/geocode resolves known hub and falls back cleanly on simulated failure", async () => {
    const okRes = await request(app)
      .post("/api/integrations/geocode")
      .send({ address: "Pune Hub (Chakan)" });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.zone).toBe("WEST-MH-01");

    const degradedRes = await request(app)
      .post("/api/integrations/geocode")
      .send({ address: "Pune Hub (Chakan)", simulateFailure: true });
    expect(degradedRes.status).toBe(200);
    expect(degradedRes.body.data.source).toBe("DEGRADED_FALLBACK");
  });

  test("POST /api/integrations/labels/:shipmentId generates shipping label with barcode", async () => {
    const res = await request(app).post("/api/integrations/labels/SHP-1001");
    expect(res.status).toBe(201);
    expect(res.body.data.labelId).toBe("LBL-SHP-1001");
    expect(res.body.data.barcodePayload).toContain("RS|RS-88421-PNQ|");
  });

  test("POST /api/integrations/notifications isolates gateway failures without crashing", async () => {
    const res = await request(app).post("/api/integrations/notifications").send({
      shipmentId: "SHP-1002",
      recipient: "ops@freshmart.in",
      message: "Shipment delayed by 35 mins near Sangamner",
      simulateGatewayDown: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe("QUEUED_FOR_RETRY");
  });

  test("GET /api/integrations/tools & POST /api/integrations/tools/execute run MCP tools", async () => {
    const manifestRes = await request(app).get("/api/integrations/tools");
    expect(manifestRes.status).toBe(200);
    expect(manifestRes.body.tools.length).toBe(4);

    const execRes = await request(app).post("/api/integrations/tools/execute").send({
      toolName: "lookup_shipment_status",
      arguments: { shipmentId: "SHP-1002" },
    });
    expect(execRes.status).toBe(200);
    expect(execRes.body.output.status).toBe("DELAYED");
  });
});