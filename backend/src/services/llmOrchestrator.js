export function generateLogisticsInsight({ prompt, shipmentId, store }) {
  const q = prompt.toLowerCase();
  const delayed = store.shipments.filter((s) => s.status === "DELAYED");
  const availableDrivers = store.drivers.filter((d) => d.status === "AVAILABLE");
  const availableVehicles = store.vehicles.filter((v) => v.status === "AVAILABLE");

  if (shipmentId) {
    const target = store.shipments.find((s) => s.id === shipmentId);
    if (!target) {
      return {
        model: process.env.LLM_MODEL || "routesphere-dispatch-v1",
        grounded: true,
        answer: `Shipment ${shipmentId} was not found in active telemetry records.`,
        citations: [],
      };
    }

    const latestPing = [...store.trackingEvents]
      .reverse()
      .find((t) => t.shipmentId === target.id);

    return {
      model: process.env.LLM_MODEL || "routesphere-dispatch-v1",
      grounded: true,
      answer: `Shipment ${target.id} (${target.customerName}) is currently ${target.status} with ETA ${target.etaMinutes} mins. ${
        target.delayReason ? `Delay cause: ${target.delayReason}. ` : ""
      }${
        latestPing
          ? `Last verified GPS checkpoint: ${latestPing.locationNote} (${latestPing.lat}, ${latestPing.lng}).`
          : "No GPS ping recorded yet."
      }`,
      citations: [target.id, latestPing?.id].filter(Boolean),
    };
  }

  if (q.includes("delay") || q.includes("risk") || q.includes("late")) {
    const summary =
      delayed.length > 0
        ? delayed.map((d) => `${d.id} (${d.customerName}): ${d.delayReason}`).join(" | ")
        : "Zero delayed shipments right now.";

    return {
      model: process.env.LLM_MODEL || "routesphere-dispatch-v1",
      grounded: true,
      answer: `Active Delay Analysis (${delayed.length} delayed): ${summary}. Available standby resources: ${availableDrivers.length} driver(s), ${availableVehicles.length} vehicle(s).`,
      citations: delayed.map((d) => d.id),
    };
  }

  if (q.includes("assign") || q.includes("capacity") || q.includes("dispatch")) {
    const unassigned = store.shipments.filter((s) => s.status === "CREATED");
    return {
      model: process.env.LLM_MODEL || "routesphere-dispatch-v1",
      grounded: true,
      answer: `Dispatch Readiness: ${unassigned.length} unassigned shipment(s) waiting. Available fleet: ${
        availableVehicles.map((v) => `${v.id} (${v.capacityKg}kg)`).join(", ") || "None"
      }. Available drivers: ${availableDrivers.map((d) => d.name).join(", ") || "None"}.`,
      citations: [...unassigned.map((u) => u.id), ...availableVehicles.map((v) => v.id)],
    };
  }

  return {
    model: process.env.LLM_MODEL || "routesphere-dispatch-v1",
    grounded: true,
    answer: `RouteSphere Operations Summary: ${store.shipments.length} shipments, ${store.vehicles.length} vehicles, ${store.drivers.length} drivers active. ${delayed.length} shipment(s) require delay mitigation.`,
    citations: store.shipments.map((s) => s.id),
  };
}