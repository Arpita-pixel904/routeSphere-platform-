import { Router } from "express";
import { store } from "../store/memoryStore.js";
import {
  createShipmentSchema,
  updateShipmentStatusSchema,
  deliveryProofSchema,
} from "../validators/schemas.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

function scopeShipmentForUser(shipment, user) {
  if (user?.role === "CUSTOMER") {
    // Redact internal driver license/phone & coarse-round GPS privacy
    const { driverId, ...publicFields } = shipment;
    return {
      ...publicFields,
      driverAssigned: Boolean(driverId),
    };
  }
  return shipment;
}

router.get("/", (req, res) => {
  const { status, trackingCode } = req.query;
  let results = store.shipments;

  // Enforce tenant/customer isolation
  if (req.user?.role === "CUSTOMER") {
    results = results.filter((s) => s.customerName === req.user.customerOrg);
  } else if (req.user?.role === "DRIVER" && req.user.driverId) {
    results = results.filter((s) => s.driverId === req.user.driverId);
  }

  if (status) {
    results = results.filter((s) => s.status === String(status).toUpperCase());
  }
  if (trackingCode) {
    results = results.filter(
      (s) => s.trackingCode.toLowerCase() === String(trackingCode).toLowerCase()
    );
  }

  const scoped = results.map((s) => scopeShipmentForUser(s, req.user));
  res.json({ count: scoped.length, data: scoped });
});

router.get("/:id", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.id);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  if (req.user?.role === "CUSTOMER" && shipment.customerName !== req.user.customerOrg) {
    return res.status(403).json({ error: "Forbidden: Shipment belongs to another customer" });
  }

  const events = store.trackingEvents
    .filter((e) => e.shipmentId === shipment.id)
    .map((ev) =>
      req.user?.role === "CUSTOMER"
        ? {
            ...ev,
            lat: Number(ev.lat.toFixed(2)),
            lng: Number(ev.lng.toFixed(2)),
          }
        : ev
    );

  return res.json({ data: { ...scopeShipmentForUser(shipment, req.user), trackingEvents: events } });
});

router.post("/", authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE"), (req, res) => {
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

router.patch("/:id/status", authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE"), (req, res) => {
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

router.post("/:id/pod", authorizeRoles("ADMIN", "DISPATCHER", "DRIVER"), (req, res) => {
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