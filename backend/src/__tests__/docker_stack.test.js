import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../../");

describe("RouteSphere Docker Logistics Stack Configuration (Assessment 09)", () => {
  test("Dockerfiles exist for frontend, backend, and tracking-service with HEALTHCHECK", () => {
    const services = ["frontend", "backend", "tracking-service"];
    for (const svc of services) {
      const dockerfilePath = path.join(rootDir, svc, "Dockerfile");
      expect(fs.existsSync(dockerfilePath)).toBe(true);
      const content = fs.readFileSync(dockerfilePath, "utf8");
      expect(content).toContain("HEALTHCHECK");
    }
  });

  test("docker-compose.yml defines all 6 stack services, networks, volumes, and health dependencies", () => {
    const composePath = path.join(rootDir, "docker-compose.yml");
    expect(fs.existsSync(composePath)).toBe(true);

    const compose = fs.readFileSync(composePath, "utf8");
    expect(compose).toContain("postgres:");
    expect(compose).toContain("redis:");
    expect(compose).toContain("backend:");
    expect(compose).toContain("tracking-service:");
    expect(compose).toContain("dispatch-worker:");
    expect(compose).toContain("frontend:");
    expect(compose).toContain("condition: service_healthy");
    expect(compose).toContain("routesphere_pgdata:");
    expect(compose).toContain("routesphere-net:");
  });
});