import { z } from "zod";

export const createShipmentSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  origin: z.string().min(2, "Origin is required"),
  destination: z.string().min(2, "Destination is required"),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "CRITICAL"]).default("NORMAL"),
  weightKg: z.number().positive("Weight must be greater than 0"),
  etaMinutes: z.number().int().positive().default(180),
});

export const updateShipmentStatusSchema = z.object({
  status: z.enum(["CREATED", "ASSIGNED", "IN_TRANSIT", "DELAYED", "DELIVERED", "CANCELLED"]),
  delayReason: z.string().nullable().optional(),
  etaMinutes: z.number().int().nonnegative().optional(),
});

export const createVehicleSchema = z.object({
  plate: z.string().min(4),
  type: z.string().min(2),
  capacityKg: z.number().positive(),
  fuelPct: z.number().min(0).max(100).default(100),
});

export const createDriverSchema = z.object({
  name: z.string().min(2),
  licenseNo: z.string().min(4),
  phone: z.string().min(7),
});

export const createAssignmentSchema = z.object({
  shipmentId: z.string().min(3),
  driverId: z.string().min(3),
  vehicleId: z.string().min(3),
  routeId: z.string().optional(),
});

export const trackingEventSchema = z.object({
  shipmentId: z.string().min(3),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  speedKmph: z.number().min(0).max(200).default(50),
  locationNote: z.string().min(2),
});

export const deliveryProofSchema = z.object({
  recipientName: z.string().min(2),
  signatureHash: z.string().min(4),
  notes: z.string().optional(),
});

export const maintenanceLogSchema = z.object({
  vehicleId: z.string().min(3),
  issue: z.string().min(3),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
});

export const aiQuerySchema = z.object({
  prompt: z.string().min(2, "Prompt cannot be empty"),
  shipmentId: z.string().optional(),
});