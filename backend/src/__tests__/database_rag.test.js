import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import request from "supertest";
import app from "../app.js";
import { resetStore, store } from "../store/memoryStore.js";
import { executeTransactionalDispatch } from "../db/logisticsRepository.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("RouteSphere Database Schema, Transactions & Grounded RAG (Assessment 03)", () => {
  beforeEach(() => {
    resetStore();
  });

  test("SQL migration and seed files exist and define core logistics tables", () => {
    const migrationFile = path.resolve(
      __dirname,
      "../../db/migrations/001_init_logistics_schema.sql"
    );
    const seedFile = path.resolve(__dirname, "../../db/seeds/001_seed_logistics_data.sql");

    const migrationSql = fs.readFileSync(migrationFile, "utf8");
    const seedSql = fs.readFileSync(seedFile, "utf8");

    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS shipments");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS dispatch_assignments");
    expect(migrationSql).toContain("CREATE TABLE IF NOT EXISTS logistics_knowledge_docs");
    expect(seedSql).toContain("INSERT INTO shipments");
  });

  test("Transactional dispatch rolls back atomically on capacity overflow", async () => {
    // Make SHP-1003 heavier than VEH-108 capacity (7000kg)
    const target = store.shipments.find((s) => s.id === "SHP-1003");
    target.weightKg = 9500;

    await expect(
      executeTransactionalDispatch({
        shipmentId: "SHP-1003",
        driverId: "DRV-03",
        vehicleId: "VEH-108",
      })
    ).rejects.toThrow(/exceeds vehicle capacity/i);

    // Ensure driver & vehicle statuses remained AVAILABLE after rollback
    expect(store.drivers.find((d) => d.id === "DRV-03").status).toBe("AVAILABLE");
    expect(store.vehicles.find((v) => v.id === "VEH-108").status).toBe("AVAILABLE");
  });

  test("POST /api/rag/retrieve returns relevant SOP documents and live delayed shipments", async () => {
    const res = await request(app).post("/api/rag/retrieve").send({
      query: "cold chain reefer delay on NH60",
      topK: 2,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.sopChunks[0].docId).toBe("SOP-COLD-01");
    expect(res.body.data.liveShipments.some((s) => s.id === "SHP-1002")).toBe(true);
  });
});