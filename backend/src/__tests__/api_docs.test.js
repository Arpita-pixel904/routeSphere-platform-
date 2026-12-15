import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import request from "supertest";
import app from "../app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../../");

describe("RouteSphere API Documentation, Postman, Sequence Diagrams & Model Card (Assessment 13)", () => {
  test("Documentation artifacts exist in docs/ directory", () => {
    expect(fs.existsSync(path.join(rootDir, "docs/api/openapi.yaml"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "docs/api/routesphere.postman_collection.json"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "docs/api/webhooks.md"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "docs/architecture/sequence-diagrams.md"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "docs/ai/MODEL_CARD.md"))).toBe(true);
  });

  test("GET /api/docs/openapi, /postman, and /model-card serve valid specs", async () => {
    const openapiRes = await request(app).get("/api/docs/openapi");
    expect(openapiRes.status).toBe(200);
    expect(openapiRes.text).toContain("openapi: 3.0.3");

    const postmanRes = await request(app).get("/api/docs/postman");
    expect(postmanRes.status).toBe(200);
    expect(postmanRes.body.item.length).toBe(6);

    const cardRes = await request(app).get("/api/docs/model-card");
    expect(cardRes.status).toBe(200);
    expect(cardRes.text).toContain("RouteSphere Dispatch Copilot");
  });
});