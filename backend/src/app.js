import express from "express";
import cors from "cors";
import morgan from "morgan";
import shipmentsRouter from "./routes/shipments.js";
import fleetRouter from "./routes/fleet.js";
import assignmentsRouter from "./routes/assignments.js";
import trackingRouter from "./routes/tracking.js";
import aiRouter from "./routes/ai.js";
import ragRouter from "./routes/rag.js";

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

app.use("/api/shipments", shipmentsRouter);
app.use("/api/fleet", fleetRouter);
app.use("/api/assignments", assignmentsRouter);
app.use("/api/tracking", trackingRouter);
app.use("/api/ai", aiRouter);
app.use("/api/rag", ragRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

export default app;