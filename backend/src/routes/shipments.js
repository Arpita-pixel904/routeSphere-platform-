import { Router } from "express";
import { store } from "../store/memoryStore.js";
import {
  createShipmentSchema,
  updateShipmentStatusSchema,
  deliveryProofSchema,
} from "../validators/schemas.js";

const router = Router();

router.get("/", (req, res) => {
  const { status, trackingCode } = req.query;
  let results = store.shipments;

  if (status) {
    results = results.filter((s) => s.status === String(status).toUpperCase());
  }
  if (trackingCode) {
    results = results.filter(
      (s) => s.trackingCode.toLowerCase() === String(trackingCode).toLowerCase()
    );
  }

  res.json({ count: results.length, data: results });
});

router.get("/:id", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.id);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }
  const events = store.trackingEvents.filter((e) => e.shipmentId === shipment.id);
  return res.json({ data: { ...shipment, trackingEvents: events } });
});

router.post("/", (req, res) => {
  const parsed = createShipmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const nextNum = 1001 + store.shipments.length;
  const newShipment = {
    id: `SHP-${nextNum}`,
    trackingCode: `RS-${Math.floor(10000 + Math.random() * 90000)}-IND`,
    ...parsed.data,
    status: "CREATED",
    driverId: null,
    vehicleId: null,
    routeId: null,
    delayReason: null,
    pod: null,
    createdAt: new Date().toISOString(),
  };

  store.shipments.push(newShipment);
  return res.status(201).json({ message: "Shipment created", data: newShipment });
});

router.patch("/:id/status", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.id);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const parsed = updateShipmentStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  shipment.status = parsed.data.status;
  if (parsed.data.delayReason !== undefined) {
    shipment.delayReason = parsed.data.delayReason;
  }
  if (parsed.data.etaMinutes !== undefined) {
    shipment.etaMinutes = parsed.data.etaMinutes;
  }

  return res.json({ message: "Shipment status updated", data: shipment });
});

router.post("/:id/pod", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.id);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const parsed = deliveryProofSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  shipment.status = "DELIVERED";
  shipment.etaMinutes = 0;
  shipment.delayReason = null;
  shipment.pod = {
    ...parsed.data,
    deliveredAt: new Date().toISOString(),
  };

  return res.status(201).json({ message: "Proof of delivery recorded", data: shipment });
});

export default router;