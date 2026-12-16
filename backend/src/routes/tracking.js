import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { trackingEventSchema } from "../validators/schemas.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";
import { getIncidentStatus } from "../incidents/incidentSimulator.js";

const router = Router();

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

router.get("/:shipmentId", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.shipmentId);
  if (
    shipment &&
    req.user?.role === "CUSTOMER" &&
    shipment.customerName !== req.user.customerOrg
  ) {
    return res.status(403).json({ error: "Forbidden: Cannot view telemetry for another customer" });
  }

  const incident = getIncidentStatus();
  const events = store.trackingEvents
    .filter((e) => e.shipmentId === req.params.shipmentId)
    .map((ev) =>
      req.user?.role === "CUSTOMER"
        ? { ...ev, lat: Number(ev.lat.toFixed(2)), lng: Number(ev.lng.toFixed(2)) }
        : ev
    );

  return res.json({
    shipmentId: req.params.shipmentId,
    degradedMode: incident.gpsOutageActive,
    fallbackNotice: incident.gpsOutageActive
      ? "GPS live stream degraded; serving last verified checkpoint projection."
      : null,
    count: events.length,
    data: events,
  });
});

router.post("/", authorizeRoles("ADMIN", "DISPATCHER", "DRIVER"), (req, res) => {
  const incident = getIncidentStatus();
  if (incident.gpsOutageActive) {
    return res.status(503).json({
      error: "GpsTelemetryOutage",
      degradedMode: true,
      fallbackAction: "QUEUED_ON_EDGE_DEVICE_FOR_REPLAY",
      message: "Live GPS ingestion temporarily unavailable during simulated outage; buffered for idempotent replay.",
    });
  }

  const parsed = trackingEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
  }

  const { eventId, recordedAt } = req.body;
  if (eventId) {
    const existing = store.trackingEvents.find((e) => e.id === eventId);
    if (existing) {
      return res.status(200).json({
        message: "Duplicate GPS event ignored idempotently",
        duplicate: true,
        data: existing,
      });
    }
  }

  const shipment = store.shipments.find((s) => s.id === parsed.data.shipmentId);
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }

  const history = store.trackingEvents.filter((e) => e.shipmentId === shipment.id);
  const lastEvent = history[history.length - 1];
  const eventTimestamp = recordedAt ? new Date(recordedAt).toISOString() : new Date().toISOString();

  if (lastEvent && recordedAt) {
    const deltaHours =
      (new Date(eventTimestamp).getTime() - new Date(lastEvent.timestamp).getTime()) / 3600000;
    if (deltaHours > 0) {
      const jumpKm = haversineKm(lastEvent.lat, lastEvent.lng, parsed.data.lat, parsed.data.lng);
      const impliedSpeed = jumpKm / deltaHours;
      if (impliedSpeed > 250) {
        return res.status(422).json({
          error: "ImpossibleGpsJump",
          message: `Implied speed ${Math.round(impliedSpeed)} km/h exceeds physical vehicle limit`,
        });
      }
    }
  }

  if (shipment.status === "ASSIGNED" || shipment.status === "CREATED") {
    shipment.status = "IN_TRANSIT";
  }

  const event = {
    id: eventId || `TRK-${9001 + store.trackingEvents.length}`,
    ...parsed.data,
    timestamp: eventTimestamp,
  };

  store.trackingEvents.push(event);
  return res.status(201).json({ message: "GPS tracking checkpoint recorded", data: event });
});

export default router;