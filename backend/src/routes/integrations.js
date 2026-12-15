import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { geocodeLocation } from "../integrations/geocodingSandbox.js";
import { generateShippingLabel } from "../integrations/labelService.js";
import { dispatchNotification, getNotificationLog } from "../integrations/notificationService.js";
import { MCP_TOOL_MANIFEST, invokeMcpTool } from "../integrations/mcpTools.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/geocode", async (req, res) => {
  const { address, simulateFailure } = req.body || {};
  if (!address) {
    return res.status(400).json({ error: "address is required" });
  }
  const result = await geocodeLocation(address, { simulateFailure: Boolean(simulateFailure) });
  return res.json({ data: result });
});

router.post(
  "/labels/:shipmentId",
  authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE"),
  (req, res) => {
    const shipment = store.shipments.find((s) => s.id === req.params.shipmentId);
    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }
    const label = generateShippingLabel(shipment);
    return res.status(201).json({ data: label });
  }
);

router.get("/notifications", authorizeRoles("ADMIN", "DISPATCHER"), (_req, res) => {
  res.json({ count: getNotificationLog().length, data: getNotificationLog() });
});

router.post(
  "/notifications",
  authorizeRoles("ADMIN", "DISPATCHER", "WAREHOUSE"),
  async (req, res) => {
    const { shipmentId, recipient, message, channel, simulateGatewayDown } = req.body || {};
    if (!shipmentId || !recipient || !message) {
      return res.status(400).json({ error: "shipmentId, recipient, and message are required" });
    }
    const record = await dispatchNotification({
      shipmentId,
      recipient,
      message,
      channel,
      simulateGatewayDown: Boolean(simulateGatewayDown),
    });
    return res.status(201).json({ data: record });
  }
);

router.get("/tools", (_req, res) => {
  res.json({ protocol: "MCP-1.0", tools: MCP_TOOL_MANIFEST });
});

router.post("/tools/execute", async (req, res) => {
  const { toolName, arguments: toolArgs } = req.body || {};
  if (!toolName) {
    return res.status(400).json({ error: "toolName is required" });
  }
  try {
    const output = await invokeMcpTool(toolName, toolArgs);
    return res.json({ toolName, output });
  } catch (err) {
    return res.status(err.statusCode || 400).json({ error: err.message });
  }
});

export default router;