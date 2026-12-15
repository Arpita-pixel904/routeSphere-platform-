import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { createAssignmentSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ count: store.assignments.length, data: store.assignments });
});

router.post("/", (req, res) => {
  const parsed = createAssignmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const { shipmentId, driverId, vehicleId, routeId } = parsed.data;
  const shipment = store.shipments.find((s) => s.id === shipmentId);
  const driver = store.drivers.find((d) => d.id === driverId);
  const vehicle = store.vehicles.find((v) => v.id === vehicleId);

  if (!shipment || !driver || !vehicle) {
    return res.status(404).json({ error: "Shipment, driver, or vehicle not found" });
  }

  if (vehicle.status === "MAINTENANCE") {
    return res.status(409).json({ error: "Cannot assign a vehicle currently in maintenance" });
  }

  if (shipment.weightKg > vehicle.capacityKg) {
    return res.status(409).json({
      error: `Shipment weight (${shipment.weightKg}kg) exceeds vehicle capacity (${vehicle.capacityKg}kg)`,
    });
  }

  shipment.driverId = driver.id;
  shipment.vehicleId = vehicle.id;
  shipment.routeId = routeId || "RTE-01";
  shipment.status = "ASSIGNED";

  driver.status = "ON_ROUTE";
  vehicle.status = "ACTIVE";

  const assignment = {
    id: `ASN-${501 + store.assignments.length}`,
    shipmentId: shipment.id,
    driverId: driver.id,
    vehicleId: vehicle.id,
    routeId: shipment.routeId,
    status: "ACTIVE",
    assignedAt: new Date().toISOString(),
  };

  store.assignments.push(assignment);
  return res.status(201).json({ message: "Dispatch assignment created", data: assignment });
});

export default router;