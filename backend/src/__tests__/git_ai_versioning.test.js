import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import request from "supertest";
import app from "../app.js";
import { resetStore } from "../store/memoryStore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../../");

describe("RouteSphere Git Collaboration & Versioned AI Prompts/Eval (Assessment 10)", () => {
  beforeEach(() => {
    resetStore();
  });

  test("Repository includes PR template, CODEOWNERS, CONTRIBUTING.md, and CHANGELOG.md", () => {
    expect(fs.existsSync(path.join(rootDir, ".github/pull_request_template.md"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, ".github/CODEOWNERS"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "CONTRIBUTING.md"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "CHANGELOG.md"))).toBe(true);
  });

  test("GET /api/ai/prompts returns active prompt version and SHA-256 checksum", async () => {
    const res = await request(app).get("/api/ai/prompts");
    expect(res.status).toBe(200);
    expect(res.body.activePrompt.version).toBe("v1.1.0");
    expect(res.body.activePrompt.checksum).toHaveLength(12);
    expect(res.body.versions.length).toBe(2);
  });

  test("POST /api/ai/evaluate runs golden evaluation dataset and passes quality gate", async () => {
    const res = await request(app)
      .post("/api/ai/evaluate")
      .send({ promptVersion: "v1.1.0" });

    expect(res.status).toBe(200);
    expect(res.body.data.qualityGatePassed).toBe(true);
    expect(res.body.data.passRate).toBe(1);
    expect(res.body.data.totalCases).toBe(4);
  });
});