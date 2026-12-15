import { Router } from "express";
import { store } from "../store/memoryStore.js";
import {
  createVehicleSchema,
  createDriverSchema,
  maintenanceLogSchema,
} from "../validators/schemas.js";

const router = Router();

router.get("/vehicles", (_req, res) => {
  res.json({ count: store.vehicles.length, data: store.vehicles });
});

router.post("/vehicles", (req, res) => {
  const parsed = createVehicleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const newVehicle = {
    id: `VEH-${100 + store.vehicles.length * 4 + 1}`,
    ...parsed.data,
    status: "AVAILABLE",
  };
  store.vehicles.push(newVehicle);
  return res.status(201).json({ message: "Vehicle registered", data: newVehicle });
});

router.get("/drivers", (_req, res) => {
  res.json({ count: store.drivers.length, data: store.drivers });
});

router.post("/drivers", (req, res) => {
  const parsed = createDriverSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const newDriver = {
    id: `DRV-0${store.drivers.length + 1}`,
    ...parsed.data,
    status: "AVAILABLE",
  };
  store.drivers.push(newDriver);
  return res.status(201).json({ message: "Driver registered", data: newDriver });
});

router.get("/routes", (_req, res) => {
  res.json({ count: store.routes.length, data: store.routes });
});

router.get("/maintenance", (_req, res) => {
  res.json({ count: store.maintenanceLogs.length, data: store.maintenanceLogs });
});

router.post("/maintenance", (req, res) => {
  const parsed = maintenanceLogSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const vehicle = store.vehicles.find((v) => v.id === parsed.data.vehicleId);
  if (!vehicle) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  if (parsed.data.severity === "HIGH" || parsed.data.severity === "CRITICAL") {
    vehicle.status = "MAINTENANCE";
  }

  const log = {
    id: `MNT-${301 + store.maintenanceLogs.length}`,
    ...parsed.data,
    status: "OPEN",
    loggedAt: new Date().toISOString(),
  };
  store.maintenanceLogs.push(log);
  return res.status(201).json({ message: "Maintenance logged", data: log });
});

export default router;