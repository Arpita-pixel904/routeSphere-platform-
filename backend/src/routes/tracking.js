import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { trackingEventSchema } from "../validators/schemas.js";

const router = Router();

router.get("/:shipmentId", (req, res) => {
  const events = store.trackingEvents.filter((e) => e.shipmentId === req.params.shipmentId);
  res.json({ shipmentId: req.params.shipmentId, count: events.length, data: events });
});

router.post("/", (req, res) => {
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