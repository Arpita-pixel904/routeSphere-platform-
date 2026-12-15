import { store } from "../store/memoryStore.js";
import { withTransaction } from "./pool.js";

const activeDispatchLocks = new Set();

/**
 * Transactional Dispatch Assignment with Concurrent Race-Condition Protection:
 * Prevents two concurrent requests from double-booking the same shipment or vehicle.
 */
export async function executeTransactionalDispatch({
  shipmentId,
  driverId,
  vehicleId,
  routeId = "RTE-01",
  dbClient = null,
}) {
  const lockKeys = [`SHP:${shipmentId}`, `VEH:${vehicleId}`, `DRV:${driverId}`];
  if (lockKeys.some((k) => activeDispatchLocks.has(k))) {
    const err = new Error(
      `Concurrent dispatch conflict: Shipment ${shipmentId}, vehicle ${vehicleId}, or driver ${driverId} is currently locked`
    );
    err.statusCode = 409;
    throw err;
  }

  lockKeys.forEach((k) => activeDispatchLocks.add(k));

  try {
    const usePostgres =
      (process.env.USE_POSTGRES === "true" && process.env.NODE_ENV !== "test") || Boolean(dbClient);

    if (usePostgres) {
      const runWork = async (client) => {
        const shpRes = await client.query("SELECT * FROM shipments WHERE id = $1 FOR UPDATE", [
          shipmentId,
        ]);
        const drvRes = await client.query("SELECT * FROM drivers WHERE id = $1 FOR UPDATE", [
          driverId,
        ]);
        const vehRes = await client.query("SELECT * FROM vehicles WHERE id = $1 FOR UPDATE", [
          vehicleId,
        ]);

        const shipment = shpRes.rows[0];
        const driver = drvRes.rows[0];
        const vehicle = vehRes.rows[0];

        if (!shipment || !driver || !vehicle) {
          const err = new Error("Shipment, driver, or vehicle not found");
          err.statusCode = 404;
          throw err;
        }
        if (shipment.status === "ASSIGNED" || shipment.status === "DELIVERED") {
          const err = new Error(`Shipment ${shipmentId} is already ${shipment.status}`);
          err.statusCode = 409;
          throw err;
        }
        if (vehicle.status !== "AVAILABLE") {
          const err = new Error(`Vehicle ${vehicleId} is not available (status: ${vehicle.status})`);
          err.statusCode = 409;
          throw err;
        }
        if (Number(shipment.weight_kg) > Number(vehicle.capacity_kg)) {
          const err = new Error(
            `Shipment weight (${shipment.weight_kg}kg) exceeds vehicle capacity (${vehicle.capacity_kg}kg)`
          );
          err.statusCode = 409;
          throw err;
        }

        const assignmentId = `ASN-${Date.now().toString().slice(-5)}`;
        await client.query(
          `UPDATE shipments SET driver_id = $1, vehicle_id = $2, route_id = $3, status = 'ASSIGNED' WHERE id = $4`,
          [driverId, vehicleId, routeId, shipmentId]
        );
        await client.query(`UPDATE drivers SET status = 'ON_ROUTE' WHERE id = $1`, [driverId]);
        await client.query(`UPDATE vehicles SET status = 'ACTIVE' WHERE id = $1`, [vehicleId]);

        const insertRes = await client.query(
          `INSERT INTO dispatch_assignments (id, shipment_id, driver_id, vehicle_id, route_id, status)
           VALUES ($1, $2, $3, $4, $5, 'ACTIVE') RETURNING *`,
          [assignmentId, shipmentId, driverId, vehicleId, routeId]
        );

        const row = insertRes.rows[0];
        return {
          id: row.id,
          shipmentId: row.shipment_id,
          driverId: row.driver_id,
          vehicleId: row.vehicle_id,
          routeId: row.route_id,
          status: row.status,
          assignedAt: row.assigned_at,
        };
      };

      return dbClient ? await runWork(dbClient) : await withTransaction(runWork);
    }

    // Atomic in-memory transaction fallback with snapshot rollback
    const snapshot = JSON.parse(JSON.stringify(store));
    try {
      const shipment = store.shipments.find((s) => s.id === shipmentId);
      const driver = store.drivers.find((d) => d.id === driverId);
      const vehicle = store.vehicles.find((v) => v.id === vehicleId);

      if (!shipment || !driver || !vehicle) {
        const err = new Error("Shipment, driver, or vehicle not found");
        err.statusCode = 404;
        throw err;
      }
      if (shipment.status === "ASSIGNED" || shipment.status === "DELIVERED") {
        const err = new Error(`Shipment ${shipmentId} is already ${shipment.status}`);
        err.statusCode = 409;
        throw err;
      }
      if (vehicle.status !== "AVAILABLE") {
        const err = new Error(`Vehicle ${vehicleId} is not available (status: ${vehicle.status})`);
        err.statusCode = 409;
        throw err;
      }
      if (shipment.weightKg > vehicle.capacityKg) {
        const err = new Error(
          `Shipment weight (${shipment.weightKg}kg) exceeds vehicle capacity (${vehicle.capacityKg}kg)`
        );
        err.statusCode = 409;
        throw err;
      }

      shipment.driverId = driver.id;
      shipment.vehicleId = vehicle.id;
      shipment.routeId = routeId;
      shipment.status = "ASSIGNED";
      driver.status = "ON_ROUTE";
      vehicle.status = "ACTIVE";

      const assignment = {
        id: `ASN-${501 + store.assignments.length}`,
        shipmentId: shipment.id,
        driverId: driver.id,
        vehicleId: vehicle.id,
        routeId,
        status: "ACTIVE",
        assignedAt: new Date().toISOString(),
      };
      store.assignments.push(assignment);
      return assignment;
    } catch (err) {
      Object.assign(store, snapshot);
      throw err;
    }
  } finally {
    lockKeys.forEach((k) => activeDispatchLocks.delete(k));
  }
}