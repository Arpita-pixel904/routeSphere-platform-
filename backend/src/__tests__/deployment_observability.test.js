import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import request from "supertest";
import app from "../app.js";
import { resetMetrics } from "../observability/metricsMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../../");

describe("RouteSphere Cloud Deployment, Security Headers & Observability (Assessment 14)", () => {
  beforeEach(() => {
    resetMetrics();
  });

  test("Cloud deployment blueprints (render.yaml, frontend/vercel.json) and DB backup script exist", () => {
    expect(fs.existsSync(path.join(rootDir, "render.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "frontend/vercel.json"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "scripts/backup_db.sh"))).toBe(true);

    const renderYaml = fs.readFileSync(path.join(rootDir, "render.yaml"), "utf8");
    expect(renderYaml).toContain("routesphere-backend");
    expect(renderYaml).toContain("routesphere-tracking-service");
    expect(renderYaml).toContain("routesphere-postgres");
  });

  test("Responses include hardened security headers and GET /api/metrics tracks HTTP & AI token usage", async () => {
    const healthRes = await request(app).get("/health");
    expect(healthRes.headers["x-content-type-options"]).toBe("nosniff");
    expect(healthRes.headers["x-frame-options"]).toBe("DENY");

    await request(app).post("/api/ai/copilot").send({
      prompt: "Summarize delayed shipments",
    });

    const metricsRes = await request(app).get("/api/metrics");
    expect(metricsRes.status).toBe(200);
    expect(metricsRes.body.data.http.totalRequests).toBeGreaterThanOrEqual(2);
    expect(metricsRes.body.data.ai.totalQueries).toBe(1);
    expect(metricsRes.body.data.ai.estimatedPromptTokens).toBeGreaterThan(0);
    expect(metricsRes.body.data.ai.estimatedCompletionTokens).toBeGreaterThan(0);
  });
});