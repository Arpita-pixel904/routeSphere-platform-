import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRouter from "./routes/auth.js";
import shipmentsRouter from "./routes/shipments.js";
import fleetRouter from "./routes/fleet.js";
import assignmentsRouter from "./routes/assignments.js";
import trackingRouter from "./routes/tracking.js";
import aiRouter from "./routes/ai.js";
import ragRouter from "./routes/rag.js";
import workflowsRouter from "./routes/workflows.js";
import integrationsRouter from "./routes/integrations.js";
import docsRouter from "./routes/docs.js";
import { authenticate, authorizeRoles } from "./middleware/authMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/health", (_req, res) => {
  res.json({
    service: "routesphere-backend",
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/docs", docsRouter);
app.use("/api/shipments", authenticate, shipmentsRouter);
app.use(
  "/api/fleet",
  authenticate,
  authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE"),
  fleetRouter
);
app.use("/api/assignments", authenticate, assignmentsRouter);
app.use("/api/tracking", authenticate, trackingRouter);
app.use("/api/ai", authenticate, aiRouter);
app.use("/api/rag", authenticate, ragRouter);
app.use("/api/workflows", authenticate, workflowsRouter);
app.use("/api/integrations", authenticate, integrationsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

export default app;