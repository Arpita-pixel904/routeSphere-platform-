import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { trackingEventSchema } from "../validators/schemas.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/:shipmentId", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.shipmentId);
  if (
    shipment &&
    req.user?.role === "CUSTOMER" &&
    shipment.customerName !== req.user.customerOrg
  ) {
    return res.status(403).json({ error: "Forbidden: Cannot view telemetry for another customer" });
  }

  const events = store.trackingEvents
    .filter((e) => e.shipmentId === req.params.shipmentId)
    .map((ev) =>
      req.user?.role === "CUSTOMER"
        ? { ...ev, lat: Number(ev.lat.toFixed(2)), lng: Number(ev.lng.toFixed(2)) }
        : ev
    );

  return res.json({ shipmentId: req.params.shipmentId, count: events.length, data: events });
});

router.post("/", authorizeRoles("ADMIN", "DISPATCHER", "DRIVER"), (req, res) => {
  const parsed = trackingEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const shipment = store.shipments.find((s) => s.id === parsed.data.shipmentId);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  if (shipment.status === "ASSIGNED" || shipment.status === "CREATED") {
    shipment.status = "IN_TRANSIT";
  }

  const event = {
    id: `TRK-${9001 + store.trackingEvents.length}`,
    ...parsed.data,
    timestamp: new Date().toISOString(),
  };

  store.trackingEvents.push(event);
  return res.status(201).json({ message: "GPS tracking checkpoint recorded", data: event });
});

export default router;