import crypto from "crypto";

export function generateShippingLabel(shipment) {
  const digest = crypto
    .createHash("sha256")
    .update(`${shipment.id}:${shipment.trackingCode}:${shipment.destination}`)
    .digest("hex")
    .slice(0, 12)
    .toUpperCase();

  return {
    labelId: `LBL-${shipment.id}`,
    shipmentId: shipment.id,
    trackingCode: shipment.trackingCode,
    carrier: "RouteSphere Express Freight",
    priorityTier: shipment.priority,
    weightKg: shipment.weightKg,
    origin: shipment.origin,
    destination: shipment.destination,
    barcodePayload: `RS|${shipment.trackingCode}|${digest}`,
    issuedAt: new Date().toISOString(),
  };
}