import { store } from "../store/memoryStore.js";
import { geocodeLocation } from "./geocodingSandbox.js";
import { generateShippingLabel } from "./labelService.js";
import { dispatchNotification } from "./notificationService.js";

export const MCP_TOOL_MANIFEST = [
  {
    name: "geocode_address",
    description: "Resolve a warehouse, hub, or destination address into GPS coordinates and zone.",
    inputSchema: {
      type: "object",
      properties: { address: { type: "string" } },
      required: ["address"],
    },
  },
  {
    name: "generate_shipping_label",
    description: "Generate a verifiable shipping waybill and barcode payload for a shipment ID.",
    inputSchema: {
      type: "object",
      properties: { shipmentId: { type: "string" } },
      required: ["shipmentId"],
    },
  },
  {
    name: "send_delay_alert",
    description: "Send a customer or dispatcher alert notification for a specific shipment.",
    inputSchema: {
      type: "object",
      properties: {
        shipmentId: { type: "string" },
        recipient: { type: "string" },
        message: { type: "string" },
      },
      required: ["shipmentId", "recipient", "message"],
    },
  },
  {
    name: "lookup_shipment_status",
    description: "Retrieve current status, ETA, and assigned vehicle for a shipment ID.",
    inputSchema: {
      type: "object",
      properties: { shipmentId: { type: "string" } },
      required: ["shipmentId"],
    },
  },
];

export async function invokeMcpTool(toolName, args = {}) {
  switch (toolName) {
    case "geocode_address": {
      if (!args.address) throw new Error("Missing required argument: address");
      return geocodeLocation(args.address, { simulateFailure: Boolean(args.simulateFailure) });
    }
    case "generate_shipping_label": {
      const shipment = store.shipments.find((s) => s.id === args.shipmentId);
      if (!shipment) {
        const err = new Error(`Shipment ${args.shipmentId} not found`);
        err.statusCode = 404;
        throw err;
      }
      return generateShippingLabel(shipment);
    }
    case "send_delay_alert": {
      if (!args.shipmentId || !args.recipient || !args.message) {
        throw new Error("shipmentId, recipient, and message are required");
      }
      return dispatchNotification(args);
    }
    case "lookup_shipment_status": {
      const shipment = store.shipments.find((s) => s.id === args.shipmentId);
      if (!shipment) {
        const err = new Error(`Shipment ${args.shipmentId} not found`);
        err.statusCode = 404;
        throw err;
      }
      return {
        id: shipment.id,
        status: shipment.status,
        etaMinutes: shipment.etaMinutes,
        vehicleId: shipment.vehicleId,
        delayReason: shipment.delayReason,
      };
    }
    default: {
      const err = new Error(`Unknown MCP tool: ${toolName}`);
      err.statusCode = 400;
      throw err;
    }
  }
}