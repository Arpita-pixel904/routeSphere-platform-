import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsRoot = path.resolve(__dirname, "../../../docs");

const router = Router();

router.get("/openapi", (_req, res) => {
  const specPath = path.join(docsRoot, "api/openapi.yaml");
  const yamlContent = fs.readFileSync(specPath, "utf8");
  res.type("text/yaml").send(yamlContent);
});

router.get("/postman", (_req, res) => {
  const collectionPath = path.join(docsRoot, "api/routesphere.postman_collection.json");
  const jsonContent = JSON.parse(fs.readFileSync(collectionPath, "utf8"));
  res.json(jsonContent);
});

router.get("/model-card", (_req, res) => {
  const cardPath = path.join(docsRoot, "ai/MODEL_CARD.md");
  const mdContent = fs.readFileSync(cardPath, "utf8");
  res.type("text/markdown").send(mdContent);
});

export default router;