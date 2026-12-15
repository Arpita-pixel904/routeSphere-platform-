import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../../");

describe("RouteSphere CI/CD Pipeline & AI Quality Gate (Assessment 11)", () => {
  test("GitHub Actions workflow exists and covers backend, frontend, python, security audit, AI gate, and Docker", () => {
    const workflowPath = path.join(rootDir, ".github/workflows/routesphere-ci.yml");
    expect(fs.existsSync(workflowPath)).toBe(true);

    const yaml = fs.readFileSync(workflowPath, "utf8");
    expect(yaml).toContain("backend-and-ai-gate:");
    expect(yaml).toContain("frontend-build-and-test:");
    expect(yaml).toContain("python-services-test:");
    expect(yaml).toContain("docker-compose-validation:");
    expect(yaml).toContain("npm audit --audit-level=high");
    expect(yaml).toContain("npm run ai:gate");
    expect(yaml).toContain("docker compose build");
  });

  test("CI AI Quality Gate script exists", () => {
    const gateScript = path.join(rootDir, "backend/src/ai/ciQualityGate.js");
    expect(fs.existsSync(gateScript)).toBe(true);
  });
});